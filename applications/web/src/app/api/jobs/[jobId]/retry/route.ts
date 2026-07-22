import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { signQueueAuthorizationContext } from '@iss/auth';
import { QueueName, enqueue } from '@iss/queue';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../../lib/api-auth';
import { jobQueueRouting } from '../../../../../lib/job-queue-routing';

/**
 * Creates a brand-new job that re-runs a previously failed job: same input
 * asset, same mask asset, same attestation policy version, a fresh idempotency
 * key, and a fresh credit reservation. Never reuses the failed job or its
 * reservation, so retries cannot double-charge.
 */
export async function POST(request: Request, { params }: { params: Promise<{ jobId: string }> }) {
  try {
    const { jobId } = await params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const previous = await prisma.job.findUnique({ where: { id: jobId }, include: { project: true } });
    if (!previous) return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    await authorizeProjectAccess(user.id, previous.projectId, 'project.write');

    if (previous.status !== 'FAILED') {
      return NextResponse.json({ error: 'Only failed jobs can be retried.' }, { status: 409 });
    }

    const input = previous.input as Record<string, unknown>;
    const routing = jobQueueRouting(previous.type, input);
    const newIdempotency = randomUUID();
    const { job, outbox } = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const created = await tx.job.create({
        data: {
          projectId: previous.projectId,
          type: previous.type,
          status: 'QUEUED',
          modelId: previous.modelId,
          idempotencyKey: newIdempotency,
          input: { ...input, retryOfJobId: previous.id } as Prisma.JsonObject,
          retryOfJobId: previous.id,
          costCredits: 0,
        },
      });
      const pending = await tx.queueOutbox.create({
        data: {
          jobId: created.id,
          queueName: routing.queueName,
          jobName: routing.jobName,
          actorId: user.id,
          workspaceId: previous.project.workspaceId ?? null,
          capability: 'project.write',
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'watermark.job.retried',
          entityType: 'job',
          entityId: created.id,
          metadata: { previousJobId: previous.id },
        },
      });
      return { job: created, outbox: pending };
    });

    const authorization = signQueueAuthorizationContext(
      {
        actorId: user.id,
        workspaceId: previous.project.workspaceId ?? null,
        resourceId: job.id,
        capability: 'project.write',
        issuedAt: Date.now(),
        nonce: randomUUID(),
        version: 1,
      },
      process.env.AUTHORIZATION_CONTEXT_SECRET ?? '',
    );
    try {
      await enqueue(
        routing.queueName,
        routing.jobName,
        { jobId: job.id, authorization },
        { jobId: `outbox-${outbox.id}-attempt-0` },
      );
      await prisma.queueOutbox.update({
        where: { id: outbox.id },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
          attempts: { increment: 1 },
          lastError: null,
        },
      });
    } catch (error) {
      await prisma.queueOutbox.update({
        where: { id: outbox.id },
        data: {
          status: 'PENDING',
          attempts: { increment: 1 },
          lastError: error instanceof Error ? error.message.slice(0, 500) : 'queue publication failed',
          nextAttemptAt: new Date(Date.now() + 30_000),
        },
      });
    }

    return NextResponse.json({ job: { id: job.id, status: job.status, retryOfJobId: previous.id } }, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to retry job.');
  }
}
