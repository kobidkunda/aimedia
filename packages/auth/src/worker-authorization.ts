import type { JobStatus, Prisma } from '@prisma/client';
import prisma from '@iss/db';

import { authorizeJob } from './resource-authorization.js';
import { verifyQueueAuthorizationContext, type SignedQueueAuthorizationContext } from './queue-authorization.js';

export async function denyQueuedJobAtomically(jobId: string): Promise<void> {
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const denied = await tx.job.updateMany({
      where: { id: jobId, status: 'QUEUED' },
      data: { status: 'FAILED', error: 'Authorization denied', finishedAt: new Date() },
    });
    if (denied.count === 0) return;
    await tx.queueEvent.create({ data: {
      jobId, kind: 'authorization.denied', message: 'Queued job authorization denied', meta: {},
    } });
  });
}

function outboxIdFromBullJobId(queuedJobId?: string): string | null {
  if (!queuedJobId?.startsWith('outbox-')) return null;
  const id = queuedJobId.slice('outbox-'.length).split('-attempt-', 1)[0];
  return id || null;
}

async function recordTransportDenial(jobId: string, queuedJobId: string | undefined, error: unknown): Promise<void> {
  const outboxId = outboxIdFromBullJobId(queuedJobId);
  if (!outboxId) return;
  const trusted = await prisma.queueOutbox.findFirst({
    where: { id: outboxId, jobId, status: { in: ['PUBLISHED', 'PUBLISHING'] } }, select: { id: true },
  });
  if (!trusted) return;
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.queueTransportEvent.create({ data: {
      outboxId: trusted.id, kind: 'authorization.transport_denied',
      message: error instanceof Error && /age|expired|timestamp/i.test(error.message) ? 'Queued authorization context expired' : 'Queued authorization context invalid',
    } });
    await tx.queueOutbox.update({ where: { id: trusted.id }, data: {
      status: 'PENDING', nextAttemptAt: new Date(), lastError: 'Authorization transport rejected',
    } });
  });
}

export async function authorizeAndClaimQueuedJob(input: {
  jobId: string;
  authorization: SignedQueueAuthorizationContext;
  queuedJobId?: string;
  expectedStatus?: JobStatus;
}): Promise<boolean> {
  let context;
  try {
    context = verifyQueueAuthorizationContext(input.authorization, {
      secret: process.env.AUTHORIZATION_CONTEXT_SECRET ?? '', jobId: input.jobId, capability: 'project.write',
    });
  } catch (error) {
    await recordTransportDenial(input.jobId, input.queuedJobId, error);
    throw error;
  }

  try {
    const authorized = await authorizeJob(context.actorId, input.jobId, context.capability);
    if ((authorized.project.workspaceId ?? null) !== context.workspaceId) {
      throw new Error('Queued authorization workspace mismatch');
    }
  } catch (error) {
    const outboxId = outboxIdFromBullJobId(input.queuedJobId);
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const denied = await tx.job.updateMany({ where: { id: input.jobId, status: 'QUEUED' }, data: { status: 'FAILED', error: 'Authorization denied', finishedAt: new Date() } });
      if (denied.count === 0) return;
      await tx.queueEvent.create({ data: { jobId: input.jobId, kind: 'authorization.denied', message: 'Queued job authorization denied', meta: {} } });
      if (outboxId) await tx.queueOutbox.updateMany({ where: { id: outboxId, jobId: input.jobId }, data: { status: 'DENIED', lastError: 'Current permission denied' } });
    });
    throw error;
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.queueAuthorizationNonce.create({ data: { jobId: input.jobId, nonce: context.nonce } });
    const claimed = await tx.job.updateMany({
      where: { id: input.jobId, status: input.expectedStatus ?? 'QUEUED' },
      data: {
        status: 'RUNNING', startedAt: new Date(), attempts: { increment: 1 },
        ...(input.queuedJobId ? { queuedJobId: input.queuedJobId } : {}),
      },
    });
    return claimed.count === 1;
  }).catch((error: unknown) => {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') return false;
    throw error;
  });
}
