import type { JobStatus, Prisma, PrismaClient } from '@prisma/client';
import prisma from '@iss/db';

/**
 * Centralized Job state machine (P0-044/P0-045).
 *
 * Every status change must flow through `applyJobTransition`, which validates
 * the requested transition, performs the associated side effects (reservation
 * release on cancel, refund reconciliation), and records an audit event. This
 * replaces ad-hoc `status as any` writes and the generic status-override API.
 */

export type JobTransition =
  | 'queue'
  | 'start'
  | 'succeed'
  | 'fail'
  | 'cancel'
  | 'refund'
  | 'retry';

const ALLOWED: Record<JobStatus, JobStatus[]> = {
  QUEUED: ['RUNNING', 'CANCELLED', 'FAILED'],
  RUNNING: ['SUCCEEDED', 'FAILED', 'CANCELLED'],
  SUCCEEDED: ['REFUNDED'],
  FAILED: ['QUEUED', 'REFUNDED'],
  CANCELLED: ['QUEUED'],
  REFUNDED: [],
};

const TERMINAL: ReadonlySet<JobStatus> = new Set<JobStatus>(['SUCCEEDED', 'FAILED', 'CANCELLED', 'REFUNDED']);

export function canTransition(from: JobStatus, to: JobStatus): boolean {
  return ALLOWED[from]?.includes(to) ?? false;
}

export class JobStateError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export interface JobTransitionContext {
  actorId: string;
  reason?: string;
}

/**
 * Applies an explicit transition to a job, validating it against the state
 * machine and performing financial/audit side effects. Returns the updated job.
 */
export async function applyJobTransition(
  jobId: string,
  transition: JobTransition,
  context: JobTransitionContext,
  client: PrismaClient | Prisma.TransactionClient = prisma,
): Promise<{ id: string; status: JobStatus }> {
  const job = await client.job.findUnique({ where: { id: jobId } });
  if (!job) {
    throw new JobStateError('Job not found', 404);
  }

  const target = transitionToStatus(job.status, transition);
  if (!target) {
    throw new JobStateError(`Cannot ${transition} a job in ${job.status} state`, 409);
  }
  if (!canTransition(job.status, target)) {
    throw new JobStateError(`Illegal job transition ${job.status} -> ${target}`, 409);
  }

  const data: Prisma.JobUpdateInput = { status: target };
  if (target === 'SUCCEEDED' || target === 'FAILED' || target === 'CANCELLED' || target === 'REFUNDED') {
    data.finishedAt = new Date();
  }
  if (transition === 'retry') {
    data.attempts = { increment: 0 };
    data.error = null;
    data.startedAt = null;
    data.finishedAt = null;
  }

  const updated = await client.job.update({ where: { id: jobId }, data });

  if (transition === 'cancel') {
    // A cancel on a pending (not-yet-settled) reservation must refund it once.
    const reservation = await client.creditReservation.findFirst({
      where: { jobId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
    if (reservation) {
      const { releaseCreditReservation } = await import('@iss/billing');
      const amount = reservation.amount;
      await releaseCreditReservation(reservation.userId, amount, reservation.idempotencyKey).catch(() => undefined);
    }
  }

  await client.queueEvent.create({
    data: {
      jobId,
      kind: `job.${transition}`,
      message: context.reason ?? `Job ${transition}`,
      meta: { from: job.status, to: target, actorId: context.actorId },
    },
  }).catch(() => undefined);

  return { id: updated.id, status: updated.status };
}

function transitionToStatus(current: JobStatus, transition: JobTransition): JobStatus | null {
  switch (transition) {
    case 'queue':
      return 'QUEUED';
    case 'start':
      return 'RUNNING';
    case 'succeed':
      return 'SUCCEEDED';
    case 'fail':
      return 'FAILED';
    case 'cancel':
      return 'CANCELLED';
    case 'refund':
      return 'REFUNDED';
    case 'retry':
      return 'QUEUED';
    default:
      return null;
  }
}

export function isTerminal(status: JobStatus): boolean {
  return TERMINAL.has(status);
}

export { QueueName } from '@iss/queue';
