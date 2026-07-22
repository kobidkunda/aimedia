import { join } from 'node:path';
import { readFile } from 'node:fs/promises';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { sha256, promoteObject, storageKey } from '@iss/storage';

export interface FinalizeInput {
  jobId: string;
  projectId: string;
  kind: 'image' | 'video';
  temporaryKey: string;
  contentType: string;
  extension: string;
  bytes: number;
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  checksum: string;
  profileId: string;
  profileVersion: string;
  detectorConfidence: number;
  metrics: unknown;
  parameters: unknown;
  attestation: unknown;
  engine?: string;
  engineVersion?: string;
}

/**
 * Promotes the engine output into a permanent, immutable asset, records the
 * MediaTransform lineage (input → mask → output), and finalizes the job with
 * the settled credit amount. Runs inside a transaction so the asset, transform,
 * and job update are atomic.
 */
export async function finalizeAsset(input: FinalizeInput): Promise<string> {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const key = finalOutputKey(input.projectId, input.jobId, input.extension);
    await promoteObject('generated', input.temporaryKey, 'generated', key);

    const asset = await tx.asset.create({
      data: {
        projectId: input.projectId,
        kind: input.kind === 'video' ? 'VIDEO' : 'IMAGE',
        status: 'ACTIVE',
        storageKey: key,
        mimeType: input.contentType,
        bytes: input.bytes,
        width: input.width ?? null,
        height: input.height ?? null,
        durationMs: input.durationMs ?? null,
        checksum: input.checksum,
        purpose: 'watermark_output',
        lineageStatus: 'READY',
        metadata: {
          generatedBy: 'watermark-engine',
          jobId: input.jobId,
          profileId: input.profileId,
          profileVersion: input.profileVersion,
        },
      },
    });

    await tx.assetVersion.create({
      data: {
        assetId: asset.id,
        storageKey: key,
        version: 1,
        bytes: input.bytes,
        mimeType: input.contentType,
      },
    });

    const job = await tx.job.findUnique({ where: { id: input.jobId }, select: { input: true } });
    const jobInput = (job?.input ?? {}) as { inputAssetId?: string; maskAssetId?: string };

    await tx.mediaTransform.create({
      data: {
        jobId: input.jobId,
        operation: 'remove_visible_watermark',
        inputAssetId: jobInput.inputAssetId ?? '',
        maskAssetId: jobInput.maskAssetId ?? null,
        outputAssetId: asset.id,
        profileId: input.profileId,
        profileVersion: input.profileVersion,
        detectorConfidence: input.detectorConfidence,
        engine: input.engine ?? 'watermark-engine',
        engineVersion: input.engineVersion ?? '1.0',
        parameters: input.parameters as Prisma.InputJsonValue,
        metrics: input.metrics as Prisma.InputJsonValue,
        attestation: input.attestation as Prisma.InputJsonValue,
        completedAt: new Date(),
      },
    });

    await tx.job.update({
      where: { id: input.jobId },
      data: {
        status: 'SUCCEEDED',
        assetId: asset.id,
        outputAssetId: asset.id,
        stage: 'COMPLETED',
        progress: 100,
        finishedAt: new Date(),
      },
    });

    return asset.id;
  });
}

export async function loadOutputBuffer(path: string): Promise<Buffer> {
  const buf = await readFile(path);
  return buf;
}

export function checksumBuffer(buffer: Buffer): string {
  return sha256(buffer);
}

export function assetStorageKey(projectId: string, jobId: string, ext: string): string {
  return join(`projects/${projectId}/generated`, `${jobId}${ext}`);
}

export function finalOutputKey(projectId: string, jobId: string, extension: string): string {
  return storageKey(`projects/${projectId}/generated`, jobId, extension);
}
