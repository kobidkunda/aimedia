import logger from '@iss/observability';
import { deleteObject, putObject, type BucketName } from '@iss/storage';
import prisma from '@iss/db';

/**
 * Deletes partial/temporary objects left behind after failure or cancellation.
 * Best-effort: a missing object is not an error, but failures are logged.
 */
export async function cleanupTemp(bucket: BucketName, key: string): Promise<void> {
  try {
    await deleteObject(bucket, key);
  } catch (err) {
    logger.warn({ err, bucket, key }, 'temp cleanup failed');
  }
}

export async function deletePartialOutput(projectId: string, jobId: string): Promise<void> {
  await cleanupTemp('generated', `projects/${projectId}/generated/${jobId}.partial`);
}

/**
 * Quarantines a failed output instead of deleting it, preserving evidence for
 * audit while keeping it out of the user's usable asset list.
 */
export async function quarantineOutput(buffer: Buffer, contentType: string, projectId: string, jobId: string): Promise<void> {
  try {
    const key = `projects/${projectId}/quarantine/${jobId}`;
    await putObject('generated', key, buffer, contentType);
    await prisma.asset
      .create({
        data: {
          projectId,
          kind: 'OTHER',
          status: 'QUARANTINED',
          storageKey: key,
          mimeType: 'application/octet-stream',
          bytes: buffer.length,
          purpose: 'watermark_failed_output',
        },
      })
      .catch(() => undefined);
  } catch (err) {
    logger.warn({ err, jobId }, 'quarantine failed');
  }
}
