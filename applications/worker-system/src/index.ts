import loadEnv from '@iss/config';
import { randomUUID } from 'node:crypto';
import { authorizeJob, signQueueAuthorizationContext } from '@iss/auth';
import { credit } from '@iss/billing';
import prisma from '@iss/db';
import type { Prisma } from '@prisma/client';
import logger from '@iss/observability';
import { enqueue, makeWorker, QueueName } from '@iss/queue';
import { settlePaymentEvent } from './payment-settlement.js';
export { settlePaymentEvent } from './payment-settlement.js';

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

export async function recoverPendingWork() {
  const now = new Date();
  const expiredBefore = new Date(now.getTime() - 6 * 60_000);
  const outbox = await prisma.queueOutbox.findMany({
    where: { OR: [
      { status: 'PENDING', nextAttemptAt: { lte: now } },
      { status: 'PUBLISHED', publishedAt: { lte: expiredBefore }, job: { status: 'QUEUED' } },
    ] }, include: { job: { select: { status: true } } }, take: 100,
  });
  for (const item of outbox) {
    const nextPublishAttempt = item.publishAttempt + 1;
    const leased = await prisma.queueOutbox.updateMany({ where: {
      id: item.id, status: item.status, publishAttempt: item.publishAttempt,
    }, data: { status: 'PUBLISHING', publishAttempt: nextPublishAttempt, attempts: { increment: 1 } } });
    if (leased.count !== 1) continue;
    try {
      const authorized = await authorizeJob(item.actorId, item.jobId, 'project.write');
      if ((authorized.project.workspaceId ?? null) !== item.workspaceId) throw new Error('Recovery workspace authorization mismatch');
      const authorization = signQueueAuthorizationContext({
        actorId: item.actorId, workspaceId: item.workspaceId, resourceId: item.jobId,
        capability: 'project.write', issuedAt: Date.now(), nonce: randomUUID(), version: 1,
      }, env.AUTHORIZATION_CONTEXT_SECRET);
      await enqueue(item.queueName as QueueName, item.jobName, { jobId: item.jobId, authorization } as never, { jobId: `outbox-${item.id}-attempt-${nextPublishAttempt}` });
      await prisma.queueOutbox.update({ where: { id: item.id }, data: { status: 'PUBLISHED', publishedAt: new Date(), lastError: null } });
    } catch (error) {
      const permanent = typeof error === 'object' && error !== null &&
        (('status' in error && error.status === 404) || ('code' in error && error.code === 'RESOURCE_NOT_FOUND'));
      if (permanent) {
        await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
          await tx.queueOutbox.updateMany({ where: { id: item.id, status: 'PUBLISHING', publishAttempt: nextPublishAttempt }, data: { status: 'DENIED', lastError: 'Current permission denied' } });
          await tx.queueEvent.create({ data: { jobId: item.jobId, kind: 'authorization.recovery_denied', message: 'Outbox recovery permission denied', meta: {} } });
        });
      } else {
        await prisma.queueOutbox.updateMany({ where: { id: item.id, status: 'PUBLISHING', publishAttempt: nextPublishAttempt }, data: { status: 'PENDING', lastError: error instanceof Error ? error.message.slice(0, 500) : 'recovery failed', nextAttemptAt: new Date(Date.now() + 60_000) } });
      }
    }
  }
  const payments = await prisma.paymentWebhookEvent.findMany({ where: { status: { in: ['PENDING', 'FAILED'] } }, take: 100 });
  for (const payment of payments) {
    const nextDeliveryAttempt = payment.deliveryAttempt + 1;
    const claimed = await prisma.paymentWebhookEvent.updateMany({
      where: { id: payment.id, status: payment.status, deliveryAttempt: payment.deliveryAttempt },
      data: { status: 'PENDING', deliveryAttempt: nextDeliveryAttempt },
    });
    if (claimed.count !== 1) continue;
    try {
      await enqueue(QueueName.system, 'payment-settlement', { task: 'payment-settlement', referenceId: payment.id }, {
        jobId: `payment-${payment.id}-attempt-${nextDeliveryAttempt}`, attempts: 3, backoff: { type: 'exponential', delay: 1_000 },
      });
    } catch (error) {
      await prisma.paymentWebhookEvent.updateMany({ where: { id: payment.id, deliveryAttempt: nextDeliveryAttempt }, data: { status: 'FAILED', lastError: error instanceof Error ? error.message.slice(0, 500) : 'payment recovery publication failed' } });
    }
  }
  return { outbox: outbox.length, payments: payments.length };
}

export function startRecoveryLoop(intervalMs = 60_000): ReturnType<typeof setInterval> {
  const timer = setInterval(() => {
    void recoverPendingWork().catch((error) => {
      logger.error({ error }, 'durable enqueue recovery failed');
    });
  }, intervalMs);
  timer.unref();
  return timer;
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

startRecoveryLoop();
logger.info({ concurrency: env.JOB_CONCURRENCY_SYSTEM }, 'system worker started');
