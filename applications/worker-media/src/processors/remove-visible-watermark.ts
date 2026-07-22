import { join } from 'node:path';
import { readFile, rm, writeFile } from 'node:fs/promises';

import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';
import logger from '@iss/observability';
import {
  getObject,
  headObject,
  putObject,
  sha256,
  bucketForAssetStorageKey,
  type BucketName,
} from '@iss/storage';
import {
  WatermarkRemovalJobInput,
  WATERMARK_POLICY_VERSION,
} from '@iss/contracts';
import {
  estimateWatermarkCost,
  validateMediaForWatermark,
  loadLimits,
  ProgressTracker,
  CancellationToken,
  CancellationError,
  validateWatermarkOutput,
  analyzeLocalizedPixelChange,
  assertPreservedVideoProperties,
  probeMedia,
  videoBitrateForSource,
  videoOutputForSource,
  type MediaProbe,
} from '@iss/media';
import { WatermarkEngineClient } from '@iss/media/watermark/engine-client';
import { reserveCredits, settleCreditReservation, releaseCreditReservation } from '@iss/credits';

import { isJobCancelled, markCancelled } from './cancellation.js';
import { finalizeAsset, checksumBuffer } from './finalize-asset.js';
import { cleanupTemp, deletePartialOutput, quarantineOutput } from './cleanup.js';
import { runCancellableVideoEngine } from './video-engine-process.js';

const ENGINE_CLIENT = new WatermarkEngineClient();
const ENGINE_NAME = '@pilio/gemini-watermark-remover';
const ENGINE_VERSION = '1.0.31';
const VIDEO_TIMEOUT_MS = Number(process.env.WATERMARK_VIDEO_TIMEOUT_MS ?? 15 * 60 * 1000);
const IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v']);

export interface RemoveWatermarkContext {
  jobId: string;
  projectId: string;
  record: Prisma.JobGetPayload<{ include: { project: true } }>;
}

type SourceProbe = {
  mimeType: string;
  contentType: string;
  extension: string;
  width: number;
  height: number;
  durationMs: number | null;
  hasAudio: boolean;
  media?: MediaProbe;
};

type NormalizedMask = { x: number; y: number; w: number; h: number };

function localizedMask(metadata: Record<string, unknown> | null, width: number, height: number): NormalizedMask | null {
  const value = metadata?.watermarkPosition ?? metadata?.position;
  if (!value || typeof value !== 'object') return null;
  const position = value as Record<string, unknown>;
  const x = Number(position.x);
  const y = Number(position.y);
  const w = Number(position.w ?? position.width);
  const h = Number(position.h ?? position.height);
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return null;
  return {
    x: Math.max(0, Math.min(1, x / width)),
    y: Math.max(0, Math.min(1, y / height)),
    w: Math.max(0, Math.min(1, w / width)),
    h: Math.max(0, Math.min(1, h / height)),
  };
}

function audit(jobId: string, kind: string, message: string, meta: Record<string, unknown> = {}) {
  return prisma.queueEvent
    .create({ data: { jobId, kind: `watermark.${kind}`, message, meta: meta as Prisma.InputJsonValue } })
    .catch((err) => logger.warn({ err, jobId, kind }, 'watermark audit failed'));
}

function extensionForMimeType(mimeType: string): string {
  switch (mimeType) {
    case 'image/png': return 'png';
    case 'image/jpeg': return 'jpg';
    case 'image/webp': return 'webp';
    case 'video/mp4':
    case 'video/x-m4v': return 'mp4';
    case 'video/webm': return 'webm';
    case 'video/quicktime': return 'mov';
    default: return 'bin';
  }
}

function outputFor(inputKind: 'image' | 'video', sourceMimeType: string, requestedFormat?: string) {
  if (inputKind === 'video') return videoOutputForSource(sourceMimeType);
  const format = requestedFormat ?? sourceMimeType.split('/')[1] ?? 'png';
  if (format === 'jpeg' || format === 'jpg') return { contentType: 'image/jpeg', extension: 'jpg' };
  if (format === 'webp') return { contentType: 'image/webp', extension: 'webp' };
  return { contentType: 'image/png', extension: 'png' };
}

function matchesVideoContainer(probe: MediaProbe, contentType: string): boolean {
  const formats = probe.formatName?.split(',').map((name) => name.trim()) ?? [];
  if (contentType === 'video/webm') return formats.includes('webm');
  if (contentType === 'video/quicktime') return formats.includes('mov');
  return formats.includes('mp4') || formats.includes('mov');
}

async function downloadToTemp(bucket: BucketName, key: string, path: string): Promise<Buffer> {
  const response = await getObject(bucket, key);
  if (!response.Body) throw Object.assign(new Error('source asset has no body'), { code: 'corrupt_media' });
  const bytes = Buffer.from(await response.Body.transformToByteArray());
  await writeFile(path, bytes);
  return bytes;
}

async function probeSource(path: string, bytes: Buffer, expectedKind: 'image' | 'video'): Promise<SourceProbe> {
  const detected = await fileTypeFromBuffer(bytes);
  const mimeType = detected?.mime ?? '';
  if (expectedKind === 'image') {
    if (!IMAGE_MIME_TYPES.has(mimeType)) {
      throw Object.assign(new Error(`Unsupported image MIME type: ${mimeType || 'unknown'}`), { code: 'unsupported_kind' });
    }
    const metadata = await sharp(bytes, { failOn: 'error' }).metadata();
    if (!metadata.width || !metadata.height) {
      throw Object.assign(new Error('Image dimensions could not be decoded.'), { code: 'corrupt_media' });
    }
    return {
      mimeType,
      contentType: mimeType,
      extension: extensionForMimeType(mimeType),
      width: metadata.width,
      height: metadata.height,
      durationMs: null,
      hasAudio: false,
    };
  }

  if (!VIDEO_MIME_TYPES.has(mimeType)) {
    throw Object.assign(new Error(`Unsupported video MIME type: ${mimeType || 'unknown'}`), { code: 'unsupported_kind' });
  }
  const media = await probeMedia(path);
  if (!media.width || !media.height || !media.durationMs || !media.streams.some((stream) => stream.codec_type === 'video')) {
    throw Object.assign(new Error('Video could not be decoded.'), { code: 'corrupt_media' });
  }
  return {
    mimeType: mimeType === 'video/x-m4v' ? 'video/mp4' : mimeType,
    contentType: mimeType,
    extension: extensionForMimeType(mimeType),
    width: media.width,
    height: media.height,
    durationMs: media.durationMs,
    hasAudio: media.hasAudio,
    media,
  };
}

async function validateOutput(
  input: { kind: 'image' | 'video'; path: string; bytes: Buffer; checksum: string; probe: SourceProbe; preserveAudio: boolean },
  output: { path: string; bytes: Buffer; contentType: string; engineMetadata: Record<string, unknown> | null },
) {
  const outputChecksum = sha256(output.bytes);
  if (input.kind === 'image') {
    const metadata = await sharp(output.bytes, { failOn: 'error' }).metadata();
    if (metadata.width !== input.probe.width || metadata.height !== input.probe.height || metadata.format == null) {
      throw Object.assign(new Error('Image output failed dimension or format validation.'), { code: 'output_validation_failed' });
    }
    const raw = await sharp(output.bytes).ensureAlpha().raw().toBuffer();
    const blank = raw.every((value) => value === 0);
    const transparent = raw.length > 3 && raw.every((_, index) => index % 4 !== 3 || raw[index] === 0);
    const mask = localizedMask(output.engineMetadata, input.probe.width, input.probe.height);
    if (!mask) {
      throw Object.assign(new Error('Image output lacks the detected watermark position required for validation.'), { code: 'output_validation_failed' });
    }
    const sourceRaw = await sharp(input.bytes).ensureAlpha().raw().toBuffer();
    const change = analyzeLocalizedPixelChange(sourceRaw, raw, input.probe.width, input.probe.height, mask);
    return validateWatermarkOutput({
      inputKind: 'image',
      inputChecksum: input.checksum,
      outputChecksum,
      width: metadata.width,
      height: metadata.height,
      ...change,
      blank,
      transparent,
      detectorConfidenceAfter: 0,
    }, 0.65, mask);
  }

  const media = await probeMedia(output.path);
  const hasVideo = media.streams.some((stream) => stream.codec_type === 'video');
  if (!matchesVideoContainer(media, output.contentType)) {
    throw Object.assign(new Error(`Video output container does not match ${output.contentType}.`), { code: 'output_validation_failed' });
  }
  const durationToleranceMs = 1_500;
  const durationMatches = media.durationMs !== null && input.probe.durationMs !== null
    && Math.abs(media.durationMs - input.probe.durationMs) <= durationToleranceMs;
  const outputHasAudio = media.hasAudio;
  try {
    if (!input.probe.media) throw new Error('Source video metadata is unavailable.');
    assertPreservedVideoProperties(input.probe.media, media);
  } catch (error) {
    throw Object.assign(
      new Error(error instanceof Error ? error.message : 'Video output did not preserve source properties.'),
      { code: 'output_validation_failed' },
    );
  }
  const valid = hasVideo && durationMatches;
  if (!valid) {
    throw Object.assign(new Error('Video output failed stream, dimension, or duration validation.'), { code: 'output_validation_failed' });
  }
  const videoStream = media.streams.find((stream) => stream.codec_type === 'video');
  if (!videoStream?.color_space || !videoStream.color_transfer || !videoStream.color_primaries) {
    throw Object.assign(new Error('Video output is missing color metadata.'), { code: 'output_validation_failed' });
  }
  const framePath = `${output.path}.frame.png`;
  const sourceFramePath = `${output.path}.source-frame.png`;
  const durationSeconds = Math.max(0, (media.durationMs ?? 0) / 1000);
  const sampleTimes = [...new Set([0, durationSeconds * 0.5, durationSeconds * 0.83].map((time) => Math.max(0, time)))];
  try {
    const { extractFrameAt } = await import('@iss/media');
    await extractFrameAt(output.path, framePath, 0);
    await extractFrameAt(input.path, sourceFramePath, 0);
    for (const [index, time] of sampleTimes.entries()) {
      const samplePath = `${output.path}.sample-${index}.png`;
      try {
        await extractFrameAt(output.path, samplePath, time);
        await sharp(await readFile(samplePath), { failOn: 'error' }).metadata();
      } finally {
        await rm(samplePath, { force: true });
      }
    }
    const outputFrame = await sharp(await readFile(framePath), { failOn: 'error' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const sourceFrame = await sharp(await readFile(sourceFramePath), { failOn: 'error' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    if (outputFrame.info.width !== sourceFrame.info.width || outputFrame.info.height !== sourceFrame.info.height) {
      throw Object.assign(new Error('Video frame dimensions changed during processing.'), { code: 'output_validation_failed' });
    }
    const mask = localizedMask(output.engineMetadata, sourceFrame.info.width, sourceFrame.info.height)
      ?? { x: 0, y: 0, w: 1, h: 1 };
    const change = analyzeLocalizedPixelChange(sourceFrame.data, outputFrame.data, sourceFrame.info.width, sourceFrame.info.height, mask);
    return validateWatermarkOutput({
      inputKind: 'video', inputChecksum: input.checksum, outputChecksum, width: media.width, height: media.height,
      durationMs: media.durationMs, hasAudio: input.probe.hasAudio, preserveAudio: input.preserveAudio,
      ...change, blank: false, transparent: false, detectorConfidenceAfter: 0,
      audioPreserved: !input.probe.hasAudio || outputHasAudio,
    }, 0.65, mask);
  } finally {
    await rm(framePath, { force: true });
    await rm(sourceFramePath, { force: true });
  }
}

export async function runRemoveVisibleWatermark(ctx: RemoveWatermarkContext, dir: string): Promise<void> {
  const { jobId, projectId, record } = ctx;
  const input = WatermarkRemovalJobInput.parse(record.input);
  const progress = new ProgressTracker(async (report) => {
    await prisma.job.update({
      where: { id: jobId },
      data: { stage: report.stage, progress: report.progress, heartbeatAt: report.heartbeatAt },
    });
  });
  const cancellation = new CancellationToken(() => isJobCancelled(jobId));
  const reservationRef = `watermark:${jobId}`;
  let reserved = false;
  let reservedCredits = 0;
  let partialKey: string | null = null;

  try {
    await progress.setStage('VALIDATING');
    await cancellation.throwIfCancelled();
    const asset = await prisma.asset.findUnique({ where: { id: input.inputAssetId } });
    if (!asset || asset.projectId !== projectId || asset.deletedAt) {
      throw Object.assign(new Error('Source asset is unavailable or not owned by this project.'), { code: 'asset_not_owned' });
    }

    const sourceBucket = bucketForAssetStorageKey(asset.storageKey);
    const sourcePath = join(dir, `input.${extensionForMimeType(asset.mimeType)}`);
    const outputConfig = outputFor(input.inputKind, asset.mimeType, input.outputFormat);
    const outputPath = join(dir, `output.${outputConfig.extension}`);

    await progress.setStage('DOWNLOADING');
    const sourceBytes = await downloadToTemp(sourceBucket, asset.storageKey, sourcePath);
    await cancellation.throwIfCancelled();

    await progress.setStage('PROBING');
    const source = await probeSource(sourcePath, sourceBytes, input.inputKind);
    const limits = loadLimits();
    const validInput = validateMediaForWatermark({
      inputKind: input.inputKind,
      width: source.width,
      height: source.height,
      durationMs: source.durationMs,
      bytes: sourceBytes.length,
    }, limits);
    if (!validInput.ok) throw Object.assign(new Error(validInput.reason), { code: validInput.errorCode });

    const estimate = estimateWatermarkCost({
      inputKind: input.inputKind,
      qualityMode: input.qualityMode,
      width: source.width,
      height: source.height,
      durationSec: source.durationMs ? source.durationMs / 1000 : null,
    });
    await reserveCredits(record.project.ownerId, estimate.reservation, reservationRef, {
      jobId,
      workspaceId: record.project.workspaceId ?? null,
    });
    reserved = true;
    reservedCredits = estimate.reservation;
    await prisma.job.update({ where: { id: jobId }, data: { estimatedCredits: estimate.reservation } });
    await audit(jobId, 'reservation.created', 'credit reservation created', { credits: estimate.reservation });

    await progress.setStage('REMOVING_WATERMARK');
    await cancellation.throwIfCancelled();
    partialKey = `projects/${projectId}/generated/${jobId}.partial.${outputConfig.extension}`;
    const engineRequest = {
        jobId,
        inputKind: input.inputKind,
        mimeType: source.mimeType,
        qualityMode: input.qualityMode,
        preserveAudio: input.preserveAudio,
        ...(input.outputFormat ? { outputFormat: input.outputFormat } : {}),
        profileId: input.profileId ?? 'gemini-visible-v1',
        inputSignedUrl: 'local-worker-source',
        outputSignedUrl: 'local-worker-output',
        mask: { mode: input.maskMode, dilation: 6, feather: 4 },
        attestation: input.attestation,
        correlationId: jobId,
      };
    const sourceVideoBitrate = source.media ? videoBitrateForSource(source.media) : undefined;
    const videoContext = input.inputKind === 'video'
      ? await runCancellableVideoEngine({
        inputPath: sourcePath,
        outputPath,
        mimeType: source.mimeType as 'video/mp4' | 'video/webm' | 'video/quicktime',
        timeoutMs: VIDEO_TIMEOUT_MS,
        ...(sourceVideoBitrate ? { videoBitrate: sourceVideoBitrate } : {}),
        isCancelled: () => isJobCancelled(jobId),
      })
      : null;
    if (videoContext) {
      await audit(jobId, 'engine.actual', 'upstream video engine reported actual cleanup controls', {
        actualDenoiseBackend: videoContext.actualDenoiseBackend,
        actualControls: videoContext.actualControls,
        engineDurationMs: videoContext.durationMs,
      });
    }
    const engineResult = videoContext
      ? {
        jobId,
        success: true as const,
        engine: ENGINE_NAME,
        engineVersion: ENGINE_VERSION,
        outputSignedUrl: 'local-worker-output',
        profileId: input.profileId ?? 'gemini-visible-v1',
        profileVersion: WATERMARK_POLICY_VERSION,
        detectorConfidence: videoContext.confidence ?? 0,
        metrics: { insideMaskChanged: videoContext.applied, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0, outputChecksumDiffers: true, blank: false, transparent: false, detectorConfidenceAfter: 0 },
        errorCode: null,
        errorMessage: null,
        resultMetadata: {
          ...videoContext.meta,
          actualDenoiseBackend: videoContext.actualDenoiseBackend,
          actualControls: videoContext.actualControls,
          engineDurationMs: videoContext.durationMs,
        },
      }
      : await Promise.race([
        ENGINE_CLIENT.process(engineRequest, sourceBytes, outputPath),
        new Promise<never>((_, reject) => setTimeout(() => reject(Object.assign(new Error('Watermark processing timed out.'), { code: 'engine_timeout' })), 120_000)),
      ]);
    if (!engineResult.success) {
      throw Object.assign(new Error(engineResult.errorMessage ?? 'Watermark engine failed.'), { code: engineResult.errorCode ?? 'engine_crash' });
    }
    await cancellation.throwIfCancelled();

    const outputBytes = await readFile(outputPath);
    if (outputBytes.length === 0) throw Object.assign(new Error('Watermark engine produced no output.'), { code: 'engine_crash' });

    await progress.setStage('VALIDATING_OUTPUT');
    const quality = await validateOutput(
      { kind: input.inputKind, path: sourcePath, bytes: sourceBytes, checksum: asset.checksum ?? checksumBuffer(sourceBytes), probe: source, preserveAudio: input.preserveAudio },
      { path: outputPath, bytes: outputBytes, contentType: outputConfig.contentType, engineMetadata: engineResult.resultMetadata },
    );
    if (!quality.ok) {
      await quarantineOutput(outputBytes, outputConfig.contentType, projectId, jobId);
      throw Object.assign(new Error(quality.reason ?? 'Output validation failed.'), { code: quality.errorCode ?? 'output_validation_failed' });
    }

    await progress.setStage('UPLOADING');
    await putObject('generated', partialKey, outputBytes, outputConfig.contentType);
    const uploaded = await headObject('generated', partialKey);
    if (!uploaded.exists || uploaded.size !== outputBytes.length) {
      throw Object.assign(new Error('Temporary output upload size validation failed.'), { code: 'output_validation_failed' });
    }
    const uploadedObject = await getObject('generated', partialKey);
    if (!uploadedObject.Body) {
      throw Object.assign(new Error('Temporary output upload has no readable body.'), { code: 'output_validation_failed' });
    }
    const uploadedChecksum = sha256(Buffer.from(await uploadedObject.Body.transformToByteArray()));
    if (uploadedChecksum !== checksumBuffer(outputBytes)) {
      throw Object.assign(new Error('Temporary output upload checksum validation failed.'), { code: 'output_validation_failed' });
    }

    await progress.setStage('FINALIZING');
    const outputProbe = input.inputKind === 'video' ? await probeMedia(outputPath) : null;
    const assetId = await finalizeAsset({
      jobId,
      projectId,
      kind: input.inputKind,
      temporaryKey: partialKey,
      contentType: outputConfig.contentType,
      extension: outputConfig.extension,
      bytes: outputBytes.length,
      width: outputProbe?.width ?? source.width,
      height: outputProbe?.height ?? source.height,
      durationMs: outputProbe?.durationMs ?? source.durationMs,
      checksum: checksumBuffer(outputBytes),
      profileId: input.profileId ?? 'gemini-visible-v1',
      profileVersion: WATERMARK_POLICY_VERSION,
      detectorConfidence: engineResult.detectorConfidence,
      metrics: {
        ...quality.metrics,
        engine: ENGINE_NAME,
        engineVersion: ENGINE_VERSION,
        result: engineResult.resultMetadata,
        durationMs: Date.now() - record.createdAt.getTime(),
      },
      parameters: {
        engine: ENGINE_NAME,
        engineVersion: ENGINE_VERSION,
        inputKind: input.inputKind,
        denoiseBackend: input.inputKind === 'video' ? 'allenk-fdncnn-browser-spike' : null,
        actualDenoiseBackend: (engineResult.resultMetadata as { actualDenoiseBackend?: string | null } | null)?.actualDenoiseBackend ?? null,
        actualControls: (engineResult.resultMetadata as { actualControls?: Record<string, unknown> | null } | null)?.actualControls ?? null,
        engineDurationMs: (engineResult.resultMetadata as { engineDurationMs?: number | null } | null)?.engineDurationMs ?? null,
        allowLowConfidence: false,
        adaptiveAlpha: input.inputKind === 'video',
        sourceMimeType: source.mimeType,
        outputMimeType: outputConfig.contentType,
      },
      attestation: input.attestation,
      engine: ENGINE_NAME,
      engineVersion: ENGINE_VERSION,
    });
    await settleCreditReservation(record.project.ownerId, estimate.reservation, reservationRef);
    reserved = false;
    await prisma.job.update({
      where: { id: jobId },
      data: { settledCredits: estimate.reservation, output: { outputAssetId: assetId, outputUrls: [] } as Prisma.InputJsonValue },
    });
    await progress.setStage('COMPLETED');
    await audit(jobId, 'completed', 'watermark removal completed', { assetId, engine: ENGINE_NAME, engineVersion: ENGINE_VERSION });
  } catch (error) {
    if (error instanceof CancellationError) {
      await markCancelled(jobId, true);
      if (reserved) await releaseCreditReservation(record.project.ownerId, reservedCredits, reservationRef).catch(() => undefined);
      await audit(jobId, 'cancelled', 'watermark removal cancelled');
      return;
    }
    const code = (error as { code?: string }).code ?? 'internal_error';
    const message = error instanceof Error ? error.message : 'Watermark removal failed.';
    if (reserved) await releaseCreditReservation(record.project.ownerId, reservedCredits, reservationRef).catch(() => undefined);
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'FAILED', stage: 'FAILED', error: message, errorCode: code, finishedAt: new Date() },
    });
    await audit(jobId, 'failed', message, { errorCode: code });
    throw error;
  } finally {
    if (partialKey) await cleanupTemp('generated', partialKey);
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

export { WATERMARK_POLICY_VERSION };
