import prisma from '@iss/db';
import logger from '@iss/observability';

/**
 * Resolves whether a watermark job has been cancelled. Cancellation is observed
 * both from the job's `cancelRequestedAt` column (set by the API) and from the
 * engine task registry. The worker checks this between every stage.
 */
export async function isJobCancelled(jobId: string): Promise<boolean> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { cancelRequestedAt: true, status: true },
  });
  if (!job) return true;
  if (job.status === 'CANCELLED') return true;
  return job.cancelRequestedAt != null;
}

export async function markCancelled(jobId: string, engineCancelled = false): Promise<void> {
  await prisma.job.update({
    where: { id: jobId },
    data: {
      status: 'CANCELLED',
      stage: 'CANCELLED',
      ...(engineCancelled ? { cancelRequestedAt: new Date() } : {}),
      finishedAt: new Date(),
    },
  });
  await prisma.queueEvent
    .create({ data: { jobId, kind: 'watermark.job.cancelled', message: 'job cancelled' } })
    .catch((err) => logger.warn({ err, jobId }, 'audit cancel failed'));
}
