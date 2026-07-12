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

export async function authorizeAndClaimQueuedJob(input: {
  jobId: string;
  authorization: SignedQueueAuthorizationContext;
  queuedJobId?: string;
  expectedStatus?: JobStatus;
}): Promise<boolean> {
  const context = verifyQueueAuthorizationContext(input.authorization, {
    secret: process.env.AUTHORIZATION_CONTEXT_SECRET ?? '',
    jobId: input.jobId,
    capability: 'project.write',
  });

  try {
    const authorized = await authorizeJob(context.actorId, input.jobId, context.capability);
    if ((authorized.project.workspaceId ?? null) !== context.workspaceId) {
      throw new Error('Queued authorization workspace mismatch');
    }
  } catch (error) {
    await denyQueuedJobAtomically(input.jobId);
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
