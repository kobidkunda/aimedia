import { join } from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
import type { Prisma } from '@prisma/client';

import loadEnv from '@iss/config';
import { authorizeAndClaimQueuedJob } from '@iss/auth';
import prisma from '@iss/db';
import {
  exportToPreset,
  joinVideos,
  probeMedia,
  transcodeVideo,
  trimVideo,
  withTempDir,
  type ExportPresetName,
} from '@iss/media';
import logger from '@iss/observability';
import { makeWorker, QueueName, type MediaJobData } from '@iss/queue';
import { bucketForAssetStorageKey, getObject, putObject, sha256 } from '@iss/storage';
import { runRemoveVisibleWatermark } from './processors/remove-visible-watermark.js';
import { normalizeUploadedVideo, NormalizationInvalidInputError } from './processors/normalize-upload.js';

const env = loadEnv();

type MediaInput = {
  operation?: string;
  inputPath?: string;
  outputPath?: string;
  uploadSessionId?: string;
  assetIds?: string[];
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

async function runWatermarkJob(job: { id?: string; data: MediaJobData }) {
  const record = await prisma.job.findUnique({ where: { id: job.data.jobId }, include: { project: true } });
  if (!record) throw new Error(`job ${job.data.jobId} not found`);
  if (record.status === 'SUCCEEDED' || record.status === 'CANCELLED') return;

  const claimed = await authorizeAndClaimQueuedJob({ jobId: job.data.jobId, authorization: job.data.authorization, ...(job.id ? { queuedJobId: job.id } : {}) });
  if (!claimed) return;
  await event(record.id, 'watermark.running', 'Watermark job started', { bullJobId: job.id });
  const input = (typeof record.input === 'object' && record.input !== null ? record.input : {}) as MediaInput;
  if (input.operation !== 'remove_visible_watermark') throw new Error(`invalid job for watermark queue: ${input.operation ?? 'unknown'}`);
  await withTempDir(async (dir) => {
    await runRemoveVisibleWatermark({
      jobId: record.id,
      projectId: record.projectId,
      record: record as Prisma.JobGetPayload<{ include: { project: true } }>,
    }, dir);
  });
}

makeWorker(QueueName.watermarkImage, runWatermarkJob, env.WATERMARK_IMAGE_CONCURRENCY);
makeWorker(QueueName.watermarkVideo, runWatermarkJob, env.WATERMARK_VIDEO_CONCURRENCY);

makeWorker(QueueName.media, async (job) => {
  const record = await prisma.job.findUnique({ where: { id: job.data.jobId }, include: { project: true } });
  if (!record) throw new Error(`job ${job.data.jobId} not found`);
  if (record.status === 'SUCCEEDED' || record.status === 'CANCELLED') return;

  const claimed = await authorizeAndClaimQueuedJob({ jobId: job.data.jobId, authorization: job.data.authorization, ...(job.id ? { queuedJobId: job.id } : {}) });
  if (!claimed) return;
  await event(record.id, 'media.running', 'Media job started', { bullJobId: job.id });

  const input = (typeof record.input === 'object' && record.input !== null ? record.input : {}) as MediaInput;

  // Old queued watermark jobs are still handled safely during a rolling
  // deployment; new jobs are routed to watermark-image/video queues above.
  if (input.operation === 'remove_visible_watermark') {
    await withTempDir(async (dir) => {
      await runRemoveVisibleWatermark({ jobId: record.id, projectId: record.projectId, record: record as Prisma.JobGetPayload<{ include: { project: true } }> }, dir);
    });
    return;
  }

  if (input.operation === 'normalize_upload') {
    await event(record.id, 'upload.normalization_queued', 'Queued video upload accepted by media worker', { bullJobId: job.id });
    try {
      const stages: string[] = [];
      const output = await withTempDir((dir) => normalizeUploadedVideo({
        jobId: record.id,
        jobInput: input,
        onStage: async (stage, detail) => {
          stages.push(stage);
          await prisma.job.update({
            where: { id: record.id },
            data: { stage, updatedAt: new Date() },
          });
          await event(record.id, `upload.normalization_${stage}`, detail ?? `Normalization stage: ${stage}`);
        },
        onProgress: async (progress) => {
          await prisma.job.update({
            where: { id: record.id },
            data: { progress: Math.max(0, Math.min(99, Math.round(progress))) },
          });
        },
      }, dir));
      await prisma.job.update({
        where: { id: record.id },
        data: {
          status: 'SUCCEEDED',
          stage: 'succeeded',
          progress: 100,
          assetId: output.assetId,
          output: { ...output, stages },
          finishedAt: new Date(),
        },
      });
      await event(record.id, 'upload.normalization_succeeded', 'Video upload is ready for browser delivery', output);
    } catch (error) {
      const invalidInput = error instanceof NormalizationInvalidInputError;
      await prisma.job.update({
        where: { id: record.id },
        data: {
          status: 'FAILED',
          stage: 'failed',
          error: error instanceof Error ? error.message : 'video normalization failed',
          errorCode: invalidInput ? 'normalization_invalid_input' : null,
          progress: 0,
          finishedAt: new Date(),
        },
      });
      await event(record.id, invalidInput ? 'upload.normalization_invalid_input' : 'upload.normalization_failed', error instanceof Error ? error.message : 'Video upload normalization failed');
      throw error;
    }
    return;
  }

  try {
    const output = await withTempDir(async (dir) => {
      let inputPath = input.inputPath;
      if (!inputPath && input.assetIds?.length) {
        const assets = await prisma.asset.findMany({
          where: { id: { in: input.assetIds }, projectId: record.projectId, deletedAt: null },
          orderBy: { createdAt: 'asc' },
        });
        if (assets.length !== input.assetIds.length) throw new Error('One or more export assets are unavailable');
        const mediaPaths: string[] = [];
        for (const asset of assets.filter((candidate) => candidate.kind === 'VIDEO')) {
          const source = await getObject(bucketForAssetStorageKey(asset.storageKey), asset.storageKey);
          if (!source.Body) throw new Error(`Export source ${asset.id} has no body`);
          const mediaPath = join(dir, `input-${asset.id}`);
          await writeFile(mediaPath, Buffer.from(await source.Body.transformToByteArray()));
          mediaPaths.push(mediaPath);
        }
        if (mediaPaths.length === 0) throw new Error('Export requires at least one generated video scene');
        inputPath = mediaPaths[0];
        if (mediaPaths.length > 1) {
          inputPath = await joinVideos(mediaPaths, join(dir, `joined-${record.id}.mp4`));
        }
      }
      if (!inputPath) throw new Error('media job inputPath or assetIds is required');
      const outputPath = input.outputPath ?? join(dir, `output-${record.id}.mp4`);
      let result: { outputPath?: string; probe?: unknown };
      switch (input.operation) {
        case 'probe':
          result = { probe: await probeMedia(inputPath) };
          break;
        case 'trim':
          if (input.startSec == null || input.endSec == null) throw new Error('trim requires startSec and endSec');
          result = { outputPath: await trimVideo(inputPath, outputPath, input.startSec, input.endSec) };
          break;
        case 'export':
          if (!input.preset) throw new Error('export requires preset');
          result = { outputPath: await exportToPreset(inputPath, outputPath, input.preset) };
          break;
        case 'transcode':
        default:
          result = { outputPath: await transcodeVideo(inputPath, outputPath) };
          break;
      }
      if (typeof result.outputPath !== 'string') return result;
      const outputProbe = await probeMedia(result.outputPath);
      if (!outputProbe.width || !outputProbe.height || outputProbe.durationMs == null) {
        throw new Error('Media output could not be verified before persistence');
      }
      const buffer = await readFile(result.outputPath);
      const storageKey = `projects/${record.projectId}/exports/${record.id}.mp4`;
      await putObject('exports', storageKey, buffer, 'video/mp4');
      const asset = await prisma.$transaction(async (tx) => {
        const created = await tx.asset.create({
          data: {
            projectId: record.projectId,
            kind: 'VIDEO',
            status: 'ACTIVE',
            storageKey,
            mimeType: 'video/mp4',
            bytes: buffer.length,
            width: outputProbe.width,
            height: outputProbe.height,
            durationMs: outputProbe.durationMs,
            checksum: sha256(buffer),
            metadata: {
              generatedBy: 'media-worker',
              jobId: record.id,
              preset: input.preset ?? null,
            },
          },
        });
        await tx.assetVersion.create({
          data: { assetId: created.id, storageKey, version: 1, bytes: buffer.length, mimeType: 'video/mp4' },
        });
        return created;
      });
      return { ...result, storageKey, assetId: asset.id };
    });

    await prisma.job.update({
      where: { id: record.id },
      data: {
        status: 'SUCCEEDED',
        assetId: typeof output === 'object' && output !== null && 'assetId' in output && typeof output.assetId === 'string' ? output.assetId : null,
        output: output as object,
        finishedAt: new Date(),
      },
    });
    await event(record.id, 'media.succeeded', 'Media job completed', output as Record<string, unknown>);
  } catch (error) {
    await prisma.job.update({ where: { id: record.id }, data: { status: 'FAILED', error: error instanceof Error ? error.message : 'media job failed', finishedAt: new Date() } });
    await event(record.id, 'media.failed', error instanceof Error ? error.message : 'Media job failed');
    throw error;
  }
}, env.JOB_CONCURRENCY_MEDIA);

logger.info({
  mediaConcurrency: env.JOB_CONCURRENCY_MEDIA,
  watermarkImageConcurrency: env.WATERMARK_IMAGE_CONCURRENCY,
  watermarkVideoConcurrency: env.WATERMARK_VIDEO_CONCURRENCY,
}, 'media workers started');
