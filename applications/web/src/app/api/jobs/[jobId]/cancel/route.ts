import { NextResponse } from 'next/server';
import type { Job, Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { applyJobTransition } from '@iss/auth';
import { releaseCreditReservation } from '@iss/billing';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../../lib/api-auth';
import { jobQueueRouting } from '../../../../../lib/job-queue-routing';

export async function POST(request: Request, context: { params: Promise<{ jobId: string }> }) {
  try {
    const { jobId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const job = await prisma.job.findUnique({ where: { id: jobId }, include: { project: true } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    // Only the project owner or a workspace member with write access may cancel.
    await authorizeProjectAccess(user.id, job.projectId, 'project.write');

    if (job.status === 'SUCCEEDED' || job.status === 'REFUNDED') {
      return NextResponse.json({ error: 'Cannot cancel a finished job.' }, { status: 409 });
    }

    // This single endpoint handles both generation jobs and watermark-removal
    // jobs, so the dynamic slug must stay consistent across the route tree.
    const routing = jobQueueRouting(job.type, job.input);
    const isWatermarkJob = routing.isWatermarkRemoval;

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      if (isWatermarkJob) {
        await tx.job.update({
          where: { id: jobId },
          data: { cancelRequestedAt: new Date(), stage: 'CANCELLING' },
        });
        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: 'watermark.job.cancelled',
            entityType: 'job',
            entityId: jobId,
            metadata: { requested: true },
          },
        });
        return { id: jobId, status: 'CANCELLING' };
      }
      return applyJobTransition(jobId, 'cancel', { actorId: user.id, reason: 'user cancel' }, tx);
    });

    // Coordinate with the queue: remove any pending/active bull job.
    try {
      const { QueueName, getQueue } = await import('@iss/queue');
      const queue = getQueue(routing.queueName);
      await queue.remove(jobId).catch(() => undefined);
    } catch {
      // Queue coordination is best-effort; the DB state is authoritative.
    }

    // Human-routed generation jobs hold a PENDING `reservation:` until an
    // operator resolves them (the worker never drains them), so cancel must
    // release it. Plain generation jobs are drained by the worker, which
    // releases the reservation itself, so we must not double-release here.
    // Watermark jobs hold a `watermark:` reservation.
    if (job.routingStatus && ['AWAITING_HUMAN', 'PENDING_HUMAN_REVIEW'].includes(job.routingStatus)) {
      await releaseCreditReservation(user.id, job.costCredits || 0, `reservation:${jobId}`).catch(() => undefined);
    }
    if (isWatermarkJob) {
      const reservation = await prisma.creditReservation.findUnique({
        where: { idempotencyKey: `watermark:${jobId}` },
        select: { amount: true },
      });
      if (reservation) {
        await releaseCreditReservation(job.project.ownerId, reservation.amount, `watermark:${jobId}`).catch(() => undefined);
      }
    }

    if (job.routingStatus && ['AWAITING_HUMAN', 'PENDING_HUMAN_REVIEW'].includes(job.routingStatus)) {
      await prisma.moderationCase.updateMany({
        where: { kind: 'campaign_routing', entityType: 'job', entityId: jobId, status: 'PENDING' },
        data: { status: 'REJECTED', reviewedAt: new Date() },
      }).catch(() => undefined);
    }

    return NextResponse.json({ job: result });
  } catch (error) {
    return apiError(error, 'Unable to cancel job.');
  }
}

export type { Job };
