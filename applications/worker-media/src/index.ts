import { join } from 'node:path';
import type { Prisma } from '@prisma/client';

import loadEnv from '@iss/config';
import { authorizeJob, WorkspaceAuthorizationError } from '@iss/auth';
import prisma from '@iss/db';
import {
  exportToPreset,
  generateThumbnail,
  imageMetadata,
  probeMedia,
  resizeImage,
  transcodeVideo,
  trimVideo,
  withTempDir,
  type ExportPresetName,
} from '@iss/media';
import logger from '@iss/observability';
import { makeWorker, QueueName, type MediaJobData } from '@iss/queue';

const env = loadEnv();

type MediaInput = {
  operation?: string;
  inputPath?: string;
  outputPath?: string;
  preset?: ExportPresetName;
  startSec?: number;
  endSec?: number;
  width?: number;
  height?: number;
};

async function event(jobId: string, kind: string, message?: string, meta: Record<string, unknown> = {}) {
  await prisma.queueEvent.create({ data: { jobId, kind, message: message ?? null, meta: meta as Prisma.InputJsonValue } }).catch((err) => {
    logger.warn({ err, jobId, kind }, 'failed to record media queue event');
  });
}

function workspaceContextMismatch() {
  const error = new WorkspaceAuthorizationError();
  Object.defineProperty(error, 'code', { value: 'WORKSPACE_CONTEXT_MISMATCH' });
  return error;
}

async function recheckAuthorization(data: MediaJobData) {
  try {
    const authorized = await authorizeJob(data.authorization.actorId, data.jobId, data.authorization.capability);
    if ((authorized.project.workspaceId ?? null) !== data.authorization.workspaceId) {
      throw workspaceContextMismatch();
    }
  } catch (error) {
    await event(data.jobId, 'authorization.denied', 'Queued job authorization denied');
    await prisma.job.update({
      where: { id: data.jobId },
      data: { status: 'FAILED', error: 'Authorization denied', finishedAt: new Date() },
    });
    throw error;
  }
}

makeWorker(QueueName.media, async (job) => {
  const record = await prisma.job.findUnique({ where: { id: job.data.jobId }, include: { project: true } });
  if (!record) throw new Error(`job ${job.data.jobId} not found`);
  if (record.status === 'SUCCEEDED' || record.status === 'CANCELLED') return;

  await recheckAuthorization(job.data);

  await prisma.job.update({ where: { id: record.id }, data: { status: 'RUNNING', startedAt: record.startedAt ?? new Date(), attempts: { increment: 1 }, ...(job.id ? { queuedJobId: job.id } : {}) } });
  await event(record.id, 'media.running', 'Media job started', { bullJobId: job.id });

  const input = (typeof record.input === 'object' && record.input !== null ? record.input : {}) as MediaInput;
  try {
    if (!input.inputPath) throw new Error('media job inputPath is required');
    const output = await withTempDir(async (dir) => {
      const outputPath = input.outputPath ?? join(dir, `output-${record.id}.mp4`);
      switch (input.operation) {
        case 'probe':
          return { probe: await probeMedia(input.inputPath!) };
        case 'trim':
          if (input.startSec == null || input.endSec == null) throw new Error('trim requires startSec and endSec');
          return { outputPath: await trimVideo(input.inputPath!, outputPath, input.startSec, input.endSec) };
        case 'export':
          if (!input.preset) throw new Error('export requires preset');
          return { outputPath: await exportToPreset(input.inputPath!, outputPath, input.preset) };
        case 'transcode':
        default:
          return { outputPath: await transcodeVideo(input.inputPath!, outputPath) };
      }
    });

    await prisma.job.update({ where: { id: record.id }, data: { status: 'SUCCEEDED', output: output as object, finishedAt: new Date() } });
    await event(record.id, 'media.succeeded', 'Media job completed', output as Record<string, unknown>);
  } catch (error) {
    await prisma.job.update({ where: { id: record.id }, data: { status: 'FAILED', error: error instanceof Error ? error.message : 'media job failed', finishedAt: new Date() } });
    await event(record.id, 'media.failed', error instanceof Error ? error.message : 'Media job failed');
    throw error;
  }
}, env.JOB_CONCURRENCY_MEDIA);

logger.info({ concurrency: env.JOB_CONCURRENCY_MEDIA }, 'media worker started');
