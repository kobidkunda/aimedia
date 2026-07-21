import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Prisma } from '@prisma/client';

import { isWatermarkNormalizationCommand, type WatermarkNormalizationStage } from '@iss/contracts';
import prisma from '@iss/db';
import { normalizeVideoForBrowser } from '@iss/media';
import { deleteObject, getObject, putObject, sha256 } from '@iss/storage';

export type NormalizeUploadInput = {
  jobId: string;
  jobInput: unknown;
  onStage?: (stage: WatermarkNormalizationStage, detail?: string) => Promise<void> | void;
  onProgress?: (progress: number) => Promise<void> | void;
};

export class NormalizationInvalidInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NormalizationInvalidInputError';
  }
}

export async function normalizeUploadedVideo(input: NormalizeUploadInput, dir: string): Promise<{ assetId: string }> {
  if (!isWatermarkNormalizationCommand(input.jobInput)) {
    throw new NormalizationInvalidInputError(
      'normalize_upload job is missing required fields (uploadSessionId, assetId, sourceMime)',
    );
  }
  const uploadSessionId = input.jobInput.uploadSessionId;
  await input.onStage?.('decoding', 'Verifying quarantined upload session');
  await input.onProgress?.(5);
  const session = await prisma.uploadSession.findUnique({ where: { id: uploadSessionId } });
  if (!session || session.status !== 'QUARANTINED' || !session.projectId) {
    throw new Error('Queued video upload is unavailable for normalization');
  }
  // The session's `mimeType` was persisted at upload-init time. It can be
  // case-mangled (e.g. `VIDEO/MP4`) or carry MIME parameters
  // (e.g. `video/mp4; codecs=avc1`). Normalise it through the same rule we
  // use for the declared `sourceMime` so the gate, the family check, and
  // the declared-vs-session comparison below all compare canonical values.
  // We bail when the session's mime is missing the slash or has an empty
  // subtype, in which case the upload is not a video at all.
  const sessionMime = normalizeSourceMime(session.mimeType);
  if (!sessionMime || !sessionMime.startsWith('video/')) {
    throw new Error('Queued video upload is unavailable for normalization');
  }
  const declaredRaw = input.jobInput.sourceMime;
  // The declared `sourceMime` comes from the caller (or from the persisted
  // asset row, which is always normalised to `video/webm` for video uploads).
  // It can be any well-formed video MIME: case-insensitive, with optional
  // `;codecs=…` parameters, or with surrounding whitespace from upstream
  // metadata. Normalize it before the family check so we accept every legal
  // video MIME string and only reject values that are not actually video.
  const declaredMime = normalizeSourceMime(declaredRaw);
  if (!declaredMime) {
    throw new NormalizationInvalidInputError(
      `normalize_upload sourceMime must be a non-empty string, received ${JSON.stringify(declaredRaw)}`,
    );
  }
  if (!declaredMime.startsWith('video/')) {
    throw new NormalizationInvalidInputError(
      `normalize_upload sourceMime must be a video MIME type, received ${declaredMime}`,
    );
  }
  if (declaredMime !== declaredRaw) {
    await input.onStage?.(
      'decoding',
      `Declared source mime ${JSON.stringify(declaredRaw)} normalised to ${declaredMime}`,
    );
  }
  if (declaredMime !== sessionMime) {
    await input.onStage?.('decoding', `Declared source mime ${declaredMime} differs from session ${sessionMime}; trusting session value`);
  }
  const asset = await prisma.asset.findFirst({ where: { uploadSessionId: session.id, status: 'QUARANTINED' } });
  if (!asset || asset.id !== input.jobInput.assetId) {
    throw new NormalizationInvalidInputError(
      'normalize_upload assetId does not match quarantined asset for upload session',
    );
  }

  await input.onStage?.('decoding', 'Fetching quarantined source bytes');
  const object = await getObject('uploads', session.storageKey);
  if (!object.Body) throw new Error('Quarantined video source has no body');
  const sourcePath = join(dir, 'source-video');
  const outputPath = join(dir, 'browser-safe.webm');
  await writeFile(sourcePath, Buffer.from(await object.Body.transformToByteArray()));
  await input.onStage?.('decoding', 'Probing source container');
  await input.onProgress?.(20);

  await input.onStage?.('transcoding', 'Writing browser-safe WebM/VP9 deliverable');
  const normalized = await normalizeVideoForBrowser(sourcePath, outputPath);
  await input.onStage?.('validating', 'Verifying browser-safe decoder output');
  await input.onProgress?.(75);
  const bytes = await readFile(normalized.path);
  const probe = normalized.probe;
  if (!probe.width || !probe.height || probe.durationMs == null) {
    throw new Error('Normalized video lacks decoded dimensions or duration');
  }

  await input.onStage?.('publishing', 'Promoting normalized asset');
  await input.onProgress?.(90);
  await putObject('assets', asset.storageKey, bytes, 'video/webm');
  try {
    await prisma.$transaction(async (tx) => {
      await tx.asset.update({
        where: { id: asset.id },
        data: {
          status: 'ACTIVE',
          mimeType: 'video/webm',
          bytes: bytes.length,
          width: probe.width,
          height: probe.height,
          durationMs: probe.durationMs,
          checksum: sha256(bytes),
          metadata: {
            ...(asset.metadata as Prisma.JsonObject),
            uploadStatus: 'ready',
            normalizedForBrowser: normalized.normalized,
            source: {
              mimeType: session.mimeType,
              filename: session.filename,
              bytes: session.bytes,
            },
            delivery: {
              container: probe.formatName,
              videoCodec: probe.videoCodec,
              videoProfile: probe.videoProfile,
              pixelFormat: probe.pixelFormat,
              audioCodec: probe.audioCodec,
            },
          },
        },
      });
      await tx.assetVersion.create({
        data: { assetId: asset.id, storageKey: asset.storageKey, version: 1, bytes: bytes.length, mimeType: 'video/webm' },
      });
      await tx.uploadSession.update({ where: { id: session.id }, data: { status: 'ACTIVE', scannedAt: new Date() } });
      await tx.queueEvent.create({
        data: {
          jobId: input.jobId,
          kind: 'upload.video_normalized',
          message: 'Uploaded video normalized for browser delivery',
          meta: { assetId: asset.id, normalized: normalized.normalized, videoCodec: probe.videoCodec, pixelFormat: probe.pixelFormat },
        },
      });
    });
  } catch (error) {
    await deleteObject('assets', asset.storageKey).catch(() => undefined);
    throw error;
  }

  await deleteObject('uploads', session.storageKey).catch(() => undefined);
  return { assetId: asset.id };
}

/**
 * Normalize a declared `sourceMime` to a canonical video/* string:
 *  - trim surrounding whitespace,
 *  - lowercase the value,
 *  - drop everything after `;` (MIME parameters such as `; codecs=avc1`).
 * Returns `null` when the value is not a non-empty string.
 */
export function normalizeSourceMime(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  const withoutParams = trimmed.split(';', 1)[0]!.trim();
  if (withoutParams.length === 0) return null;
  // Require a non-empty subtype so that `video/` is not accepted as a video
  // MIME type. We still preserve the lowercase form of whatever the caller
  // gave us (e.g. `Video/MP4` → `video/mp4`).
  const slashIndex = withoutParams.indexOf('/');
  if (slashIndex < 0) return withoutParams.toLowerCase();
  if (withoutParams.length <= slashIndex + 1) return null;
  return withoutParams.toLowerCase();
}
