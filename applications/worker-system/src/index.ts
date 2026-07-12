import loadEnv from '@iss/config';
import { randomUUID } from 'node:crypto';
import { authorizeJob, signQueueAuthorizationContext } from '@iss/auth';
import { credit } from '@iss/billing';
import prisma from '@iss/db';
import type { Prisma } from '@prisma/client';
import logger from '@iss/observability';
import { enqueue, makeWorker, QueueName } from '@iss/queue';

const env = loadEnv();

async function cleanup() {
  const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7);
  const failedJobs = await prisma.job.updateMany({
    where: { status: 'RUNNING', updatedAt: { lt: cutoff } },
    data: { status: 'FAILED', error: 'Timed out by system cleanup', finishedAt: new Date() },
  });
  const tempUploads = await prisma.uploadSession.updateMany({
    where: { status: 'QUARANTINED', createdAt: { lt: cutoff } },
    data: { status: 'DELETED' },
  });
  return { failedJobs: failedJobs.count, tempUploads: tempUploads.count };
}

async function grantRecurringCredits(subscriptionId?: string) {
  const subscriptions = await prisma.subscription.findMany({
    where: subscriptionId ? { id: subscriptionId } : { status: { in: ['ACTIVE', 'TRIALING'] }, currentPeriodStart: { lte: new Date() } },
    include: { plan: true },
    take: subscriptionId ? 1 : 100,
  });
  for (const sub of subscriptions) {
    if (sub.creditsPerPeriod <= 0) continue;
    await credit(sub.userId, sub.creditsPerPeriod, 'GRANT', `subscription:${sub.id}:${sub.currentPeriodStart.toISOString()}`, {
      planCode: sub.planCode,
      subscriptionId: sub.id,
    });
    await prisma.subscription.update({ where: { id: sub.id }, data: { creditsGrantedAt: new Date() } });
  }
  return { granted: subscriptions.length };
}

export async function settlePaymentEvent(eventId: string) {
  const event = await prisma.paymentWebhookEvent.findUnique({ where: { id: eventId } });
  if (!event || event.status === 'SUCCEEDED') return { settled: false };
  const claimed = await prisma.paymentWebhookEvent.updateMany({
    where: { id: eventId, status: { in: ['PENDING', 'FAILED'] } },
    data: { status: 'PROCESSING', attempts: { increment: 1 }, lastError: null },
  });
  if (claimed.count !== 1) return { settled: false };
  try {
    const payload = event.payload as unknown as { data: { userId: string; workspaceId: string | null; gatewayPaymentId: string; credits: number; amountMinor: number; currency: string } };
    const data = payload.data;
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      if (data.workspaceId) {
        const membership = await tx.workspaceMember.findFirst({ where: { workspaceId: data.workspaceId, userId: data.userId, revokedAt: null } });
        if (!membership) throw new Error('Payment workspace membership is no longer valid');
      }
      await tx.payment.create({ data: {
        userId: data.userId, workspaceId: data.workspaceId, gateway: event.gateway,
        gatewayPaymentId: data.gatewayPaymentId, amountMinor: data.amountMinor,
        currency: data.currency, status: 'SUCCEEDED', idempotencyKey: `${event.gateway}:${event.gatewayEventId}`,
      } });
      const latest = await tx.creditLedger.findFirst({
        where: { userId: data.userId, workspaceId: data.workspaceId }, orderBy: { createdAt: 'desc' },
      });
      await tx.creditLedger.create({ data: {
        userId: data.userId, workspaceId: data.workspaceId, delta: data.credits,
        balanceAfter: (latest?.balanceAfter ?? 0) + data.credits, reason: 'PURCHASE',
        reference: `${event.gateway}:${event.gatewayEventId}`, metadata: { paymentWebhookEventId: event.id },
      } });
      await tx.paymentWebhookEvent.update({ where: { id: event.id }, data: { status: 'SUCCEEDED', processedAt: new Date() } });
    });
    return { settled: true };
  } catch (error) {
    await prisma.paymentWebhookEvent.update({ where: { id: event.id }, data: {
      status: 'FAILED', lastError: error instanceof Error ? error.message.slice(0, 500) : 'settlement failed',
    } });
    throw error;
  }
}

export async function recoverPendingWork() {
  const outbox = await prisma.queueOutbox.findMany({ where: { status: 'PENDING', nextAttemptAt: { lte: new Date() } }, take: 100 });
  for (const item of outbox) {
    try {
      const authorized = await authorizeJob(item.actorId, item.jobId, 'project.write');
      if ((authorized.project.workspaceId ?? null) !== item.workspaceId) throw new Error('Recovery workspace authorization mismatch');
      const authorization = signQueueAuthorizationContext({
        actorId: item.actorId, workspaceId: item.workspaceId, resourceId: item.jobId,
        capability: 'project.write', issuedAt: Date.now(), nonce: randomUUID(), version: 1,
      }, env.AUTHORIZATION_CONTEXT_SECRET);
      await enqueue(item.queueName as QueueName, item.jobName, { jobId: item.jobId, authorization } as never, { jobId: `outbox:${item.id}` });
      await prisma.queueOutbox.update({ where: { id: item.id }, data: { status: 'PUBLISHED', publishedAt: new Date(), attempts: { increment: 1 }, lastError: null } });
    } catch (error) {
      await prisma.queueOutbox.update({ where: { id: item.id }, data: { attempts: { increment: 1 }, lastError: error instanceof Error ? error.message.slice(0, 500) : 'recovery failed', nextAttemptAt: new Date(Date.now() + 60_000) } });
    }
  }
  const payments = await prisma.paymentWebhookEvent.findMany({ where: { status: { in: ['PENDING', 'FAILED'] } }, take: 100 });
  for (const payment of payments) {
    await enqueue(QueueName.system, 'payment-settlement', { task: 'payment-settlement', referenceId: payment.id }, { jobId: `payment:${payment.id}` });
  }
  return { outbox: outbox.length, payments: payments.length };
}

makeWorker(QueueName.system, async (job) => {
  logger.info({ task: job.data.task, referenceId: job.data.referenceId }, 'system task received');
  switch (job.data.task) {
    case 'cleanup':
    case 'storage-reconcile':
      logger.info(await cleanup(), 'system cleanup completed');
      break;
    case 'recovery':
      logger.info(await recoverPendingWork(), 'durable enqueue recovery completed');
      break;
    case 'payment-settlement':
      if (!job.data.referenceId) throw new Error('payment settlement referenceId is required');
      logger.info(await settlePaymentEvent(job.data.referenceId), 'payment settlement completed');
      break;
    case 'recurring-credits':
    case 'subscription-renew':
      logger.info(await grantRecurringCredits(job.data.referenceId), 'recurring credits completed');
      break;
    case 'invoice':
    case 'notify':
      logger.info({ task: job.data.task, referenceId: job.data.referenceId }, 'system task acknowledged');
      break;
  }
}, env.JOB_CONCURRENCY_SYSTEM);

logger.info({ concurrency: env.JOB_CONCURRENCY_SYSTEM }, 'system worker started');
