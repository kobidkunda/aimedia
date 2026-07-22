/**
 * Output ingestion pipeline (P0-060..070).
 *
 * Streams provider output → validates → stores in MinIO → creates Asset/AssetVersion
 * → links to Job → settles credits. All inside a single saga with recovery semantics.
 *
 * The job is never marked SUCCEEDED before the asset is durably committed.
 * Credits are settled after the asset commit so a DB failure before settling
 * does not cause spend without a durable result.
 */

import { mkdtemp, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import prisma from '@iss/db';
import { putObject, deleteObject, sha256 } from '@iss/storage';
import { imageMetadata, generateThumbnail, probeMedia, generatePoster } from '@iss/media';
import { settleCreditReservation } from '@iss/billing';
import logger from '@iss/observability';

const MAX_DOWNLOAD_BYTES = 100 * 1024 * 1024; // 100 MB hard cap
const DOWNLOAD_TIMEOUT_MS = 60_000;

export interface IngestOptions {
  jobId: string;
  userId: string;
  projectId: string;
  workspaceId: string | null;
  outputUrls: string[];
  capability: string;
  costCredits: number;
  reservationRef: string;
}

export interface IngestResult {
  assetIds: string[];
  settled: boolean;
}

async function downloadWithLimit(url: string): Promise<Buffer> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw Object.assign(new Error(`download failed: ${res.status}`), { code: 'DOWNLOAD_FAILED' });
    const chunks: Uint8Array[] = [];
    let total = 0;
    const reader = res.body?.getReader();
    if (!reader) throw new Error('no response body');
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_DOWNLOAD_BYTES) { reader.cancel(); throw Object.assign(new Error('output exceeds size limit'), { code: 'OUTPUT_TOO_LARGE' }); }
      chunks.push(value);
    }
    return Buffer.concat(chunks.map((c) => Buffer.from(c)));
  } finally {
    clearTimeout(timer);
  }
}

function sniffMime(buffer: Buffer, url: string): string {
  if (buffer.length >= 4) {
    const hex = buffer.toString('hex', 0, 4).toUpperCase();
    if (hex === '89504E47') return 'image/png';
    if (hex.startsWith('FFD8FF')) return 'image/jpeg';
    if (hex === '47494638') return 'image/gif';
    if (buffer.length >= 12 && buffer.slice(4, 8).toString('ascii') === 'ftyp') return 'video/mp4';
    if (hex === '52494646') return 'audio/wav';
    if (hex.substring(0, 6) === '494433') return 'audio/mpeg';
  }
  const ext = (url.split('?')[0]?.split('.').pop() ?? '').toLowerCase();
  const map: Record<string, string> = {
    mp4: 'video/mp4',
    webm: 'video/webm',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
  };
  return map[ext] ?? 'application/octet-stream';
}

function mimeToKind(mime: string): 'IMAGE' | 'VIDEO' | 'AUDIO' | 'OTHER' {
  if (mime.startsWith('image/')) return 'IMAGE';
  if (mime.startsWith('video/')) return 'VIDEO';
  if (mime.startsWith('audio/')) return 'AUDIO';
  return 'OTHER';
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}

/**
 * Text-generation capabilities (e.g. gpt-4o-mini) return inline content rather
 * than a media URL. Persist that text directly as a DOCUMENT asset so the job
 * still completes and the result is inspectable, instead of failing because the
 * worker tries to download a non-URL string.
 */
async function ingestText(text: string, index: number, opts: IngestOptions): Promise<string> {
  const buffer = Buffer.from(text, 'utf-8');
  const checksum = sha256(buffer);

  const existing = await prisma.asset.findFirst({
    where: {
      checksum,
      project: { id: opts.projectId },
      deletedAt: null,
      metadata: { path: ['jobId'], equals: opts.jobId },
    },
    select: { id: true },
  });
  if (existing) return existing.id;

  const filename = `${opts.capability}-${opts.jobId}-${index}.txt`;
  const assetKey = `projects/${opts.projectId}/generated/${filename}`;
  await putObject('generated', assetKey, buffer, 'text/plain');

  const asset = await prisma.$transaction(async (tx) => {
    const created = await tx.asset.create({
      data: {
        projectId: opts.projectId,
        kind: 'DOCUMENT',
        status: 'ACTIVE',
        storageKey: assetKey,
        mimeType: 'text/plain',
        bytes: buffer.length,
        checksum,
        metadata: {
          generatedBy: 'provider',
          capability: opts.capability,
          jobId: opts.jobId,
          textPreview: text.slice(0, 500),
        },
      },
    });
    await tx.assetVersion.create({
      data: { assetId: created.id, storageKey: assetKey, version: 1, bytes: buffer.length, mimeType: 'text/plain' },
    });
    return created;
  });

  return asset.id;
}

async function ingestOne(url: string, index: number, opts: IngestOptions): Promise<string> {
  let assetKey: string | null = null;
  let thumbKey: string | null = null;

  try {
    const buffer = await downloadWithLimit(url);
    const checksum = sha256(buffer);

    // Idempotency: same checksum linked to this job already?
    const existing = await prisma.asset.findFirst({
      where: {
        checksum,
        project: { id: opts.projectId },
        deletedAt: null,
        metadata: { path: ['jobId'], equals: opts.jobId },
      },
      select: { id: true },
    });
    if (existing) return existing.id;

    const mime = sniffMime(buffer, url);
    const kind = mimeToKind(mime);
    const ext = mime.split('/')[1] ?? 'bin';
    const filename = `${opts.capability}-${opts.jobId}-${index}.${ext}`;

    assetKey = `projects/${opts.projectId}/generated/${filename}`;
    await putObject('generated', assetKey, buffer, mime);

    let width: number | null = null;
    let height: number | null = null;
    let durationMs: number | null = null;
    if (kind === 'IMAGE') {
      try {
        const meta = await imageMetadata(buffer);
        width = meta.width ?? null;
        height = meta.height ?? null;
        const thumb = await generateThumbnail(buffer);
        thumbKey = `thumbnails/${opts.projectId}/${opts.jobId}-${index}.jpg`;
        await putObject('thumbnails', thumbKey, thumb, 'image/jpeg');
      } catch (e) {
        logger.warn({ err: e, jobId: opts.jobId }, 'thumbnail generation failed (non-fatal)');
      }
    } else if (kind === 'VIDEO') {
      try {
        const dir = await mkdtemp(join(tmpdir(), 'iss-ingest-'));
        const probePath = join(dir, `probe.${ext}`);
        const posterPath = join(dir, 'poster.jpg');
        try {
          await writeFile(probePath, buffer);
          const probe = await probeMedia(probePath);
          width = probe.width ?? null;
          height = probe.height ?? null;
          durationMs = probe.durationMs ?? null;
          await generatePoster(probePath, posterPath);
          const posterBuffer = await readFile(posterPath);
          thumbKey = `thumbnails/${opts.projectId}/${opts.jobId}-${index}.jpg`;
          await putObject('thumbnails', thumbKey, posterBuffer, 'image/jpeg');
        } finally {
          await rm(dir, { recursive: true, force: true });
        }
      } catch (e) {
        logger.warn({ err: e, jobId: opts.jobId }, 'video probe/thumbnail failed (non-fatal)');
      }
    }

    const asset = await prisma.$transaction(async (tx) => {
      const created = await tx.asset.create({
        data: {
          projectId: opts.projectId,
          kind,
          status: 'ACTIVE',
          storageKey: assetKey!,
          mimeType: mime,
          bytes: buffer.length,
          width,
          height,
          durationMs,
          checksum,
          metadata: {
            generatedBy: 'provider',
            capability: opts.capability,
            jobId: opts.jobId,
            thumbnailKey: thumbKey,
            providerUrl: url,
          },
        },
      });
      await tx.assetVersion.create({
        data: {
          assetId: created.id,
          storageKey: assetKey!,
          version: 1,
          bytes: buffer.length,
          mimeType: mime,
        },
      });
      return created;
    });

    return asset.id;
  } catch (err) {
    if (assetKey) await deleteObject('generated', assetKey).catch(() => {});
    if (thumbKey) await deleteObject('thumbnails', thumbKey).catch(() => {});
    throw err;
  }
}

/**
 * Ingest all provider outputs for a job. Idempotent on job.status === SUCCEEDED.
 * Settles reservation after asset commit; logs but does not throw on settle failure.
 */
export async function ingestJobOutputs(opts: IngestOptions): Promise<IngestResult> {
  // Idempotency: already done?
  const jobNow = await prisma.job.findUnique({ where: { id: opts.jobId }, select: { status: true, assetId: true } });
  if (jobNow?.status === 'SUCCEEDED') {
    return { assetIds: jobNow.assetId ? [jobNow.assetId] : [], settled: true };
  }

  const assetIds: string[] = [];
  for (let i = 0; i < opts.outputUrls.length; i++) {
    const url = opts.outputUrls[i];
    if (!url) continue;
    // Text-generation outputs are inline content, not downloadable URLs.
    const assetId = isHttpUrl(url)
      ? await ingestOne(url, i, opts)
      : await ingestText(url, i, opts);
    assetIds.push(assetId);
  }

  // Commit job SUCCEEDED and link first output asset atomically.
  const primaryAssetId = assetIds[0] ?? null;
  await prisma.job.update({
    where: { id: opts.jobId },
    data: { status: 'SUCCEEDED', assetId: primaryAssetId, finishedAt: new Date() },
  });

  let settled = opts.costCredits === 0;
  if (opts.costCredits > 0) {
    try {
      await settleCreditReservation(opts.userId, opts.costCredits, opts.reservationRef);
      settled = true;
    } catch (e) {
      logger.error({ err: e, jobId: opts.jobId }, 'credit settlement failed after asset commit — reconciliation required');
    }
  }

  logger.info({ jobId: opts.jobId, assetIds, settled }, 'output ingestion complete');
  return { assetIds, settled };
}
