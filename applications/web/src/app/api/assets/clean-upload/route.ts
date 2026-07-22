import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { WatermarkBrowserResult } from '@iss/contracts';
import { promoteObject, signedUploadUrl, verifyObject } from '@iss/storage';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../lib/api-auth';

const MAX_CLEAN_OUTPUT_BYTES = 100 * 1024 * 1024;
const RECEIPT_TTL_MS = 15 * 60 * 1000;

type UploadReceipt = {
  assetId: string;
  userId: string;
  uploadKey: string;
  result: ReturnType<typeof WatermarkBrowserResult.parse>;
  expiresAt: number;
};

function canonical(receipt: UploadReceipt): string {
  return JSON.stringify(receipt);
}

function signReceipt(receipt: UploadReceipt): string {
  return createHmac('sha256', process.env.AUTHORIZATION_CONTEXT_SECRET ?? '')
    .update(canonical(receipt))
    .digest('base64url');
}

function encodeReceipt(receipt: UploadReceipt): string {
  return Buffer.from(JSON.stringify({ receipt, signature: signReceipt(receipt) })).toString('base64url');
}

function decodeReceipt(token: string): UploadReceipt | null {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64url').toString('utf8')) as {
      receipt?: UploadReceipt;
      signature?: string;
    };
    if (!payload.receipt || typeof payload.signature !== 'string') return null;
    const expected = Buffer.from(signReceipt(payload.receipt));
    const provided = Buffer.from(payload.signature);
    if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return null;
    if (!Number.isFinite(payload.receipt.expiresAt) || payload.receipt.expiresAt <= Date.now()) return null;
    return payload.receipt;
  } catch {
    return null;
  }
}

function assetKindFor(mimeType: string): 'IMAGE' | 'VIDEO' {
  return mimeType.startsWith('video/') ? 'VIDEO' : 'IMAGE';
}

function canonicalOutputMimeType(mimeType: string): 'image/png' | 'image/jpeg' | 'image/webp' | 'video/mp4' | 'video/webm' | null {
  const base = mimeType.split(';', 1)[0]?.trim().toLowerCase();
  return base === 'image/png' || base === 'image/jpeg' || base === 'image/webp' || base === 'video/mp4' || base === 'video/webm'
    ? base
    : null;
}

async function sourceForWrite(userId: string, assetId: string) {
  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset || asset.deletedAt) return null;
  await authorizeProjectAccess(userId, asset.projectId, 'project.write');
  return asset;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const assetId = typeof body.assetId === 'string' ? body.assetId : null;
    const parsed = WatermarkBrowserResult.safeParse(body.result);
    if (!assetId || !parsed.success) {
      return NextResponse.json({ error: 'assetId and a valid browser result payload are required.' }, { status: 422 });
    }
    const outputMimeType = canonicalOutputMimeType(parsed.data.outputMimeType);
    if (!outputMimeType) {
      return NextResponse.json({ error: 'Browser output MIME type is not supported.' }, { status: 422 });
    }
    const result = { ...parsed.data, outputMimeType };
    if (!result.applied || result.outputBytes <= 0 || result.outputBytes > MAX_CLEAN_OUTPUT_BYTES) {
      return NextResponse.json({ error: 'Browser output does not meet the publication requirements.' }, { status: 422 });
    }

    const source = await sourceForWrite(user.id, assetId);
    if (!source) return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });

    const extension = result.outputMimeType === 'video/mp4'
      ? 'mp4'
      : result.outputMimeType === 'video/webm'
      ? 'webm'
      : result.outputMimeType === 'image/jpeg'
        ? 'jpg'
        : result.outputMimeType.split('/')[1] ?? 'bin';
    const uploadKey = `projects/${source.projectId}/uploads/clean-${randomUUID()}.${extension}`;
    const { url: uploadUrl } = await signedUploadUrl('uploads', uploadKey, result.outputMimeType);
    const receipt = encodeReceipt({
      assetId: source.id,
      userId: user.id,
      uploadKey,
      result,
      expiresAt: Date.now() + RECEIPT_TTL_MS,
    });

    return NextResponse.json({
      uploadUrl,
      uploadMimeType: result.outputMimeType,
      uploadKey,
      uploadReceipt: receipt,
      sourceAssetId: source.id,
    }, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to initialize cleaned asset upload.');
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const uploadReceipt = typeof body.uploadReceipt === 'string' ? body.uploadReceipt : null;
    if (!uploadReceipt) return NextResponse.json({ error: 'uploadReceipt is required.' }, { status: 422 });
    const receipt = decodeReceipt(uploadReceipt);
    if (!receipt || receipt.userId !== user.id) {
      return NextResponse.json({ error: 'The cleaned upload receipt is invalid or expired.' }, { status: 403 });
    }

    const source = await sourceForWrite(user.id, receipt.assetId);
    if (!source) return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });

    const object = await verifyObject('uploads', receipt.uploadKey, {
      contentType: receipt.result.outputMimeType,
      minBytes: 1,
      maxBytes: MAX_CLEAN_OUTPUT_BYTES,
    });
    if (object.size !== receipt.result.outputBytes) {
      return NextResponse.json({ error: 'Uploaded output size does not match the browser result.' }, { status: 409 });
    }

    const extension = receipt.result.outputMimeType === 'video/mp4'
      ? 'mp4'
      : receipt.result.outputMimeType === 'video/webm'
      ? 'webm'
      : receipt.result.outputMimeType === 'image/jpeg'
        ? 'jpg'
        : receipt.result.outputMimeType.split('/')[1] ?? 'bin';
    const finalKey = `projects/${source.projectId}/assets/clean-${randomUUID()}.${extension}`;
    await promoteObject('uploads', receipt.uploadKey, 'assets', finalKey);

    const derivative = await prisma.$transaction(async (tx) => {
      const created = await tx.asset.create({
        data: {
          projectId: source.projectId,
          parentAssetId: source.id,
          kind: assetKindFor(receipt.result.outputMimeType),
          status: 'ACTIVE',
          storageKey: finalKey,
          mimeType: receipt.result.outputMimeType,
          bytes: receipt.result.outputBytes,
          width: receipt.result.width,
          height: receipt.result.height,
          durationMs: receipt.result.durationMs,
          checksum: receipt.result.outputChecksum,
          purpose: 'watermark-removal',
          metadata: {
            watermark: {
              engine: receipt.result.detection.engine,
              engineVersion: receipt.result.detection.engineVersion,
              confidence: receipt.result.confidence,
              rect: receipt.result.detection.rect,
              capturedAt: receipt.result.capturedAt,
              userAgentHash: receipt.result.userAgentHash,
              metrics: receipt.result.metrics,
            },
          },
        },
      });
      await tx.assetVersion.create({
        data: {
          assetId: created.id,
          storageKey: finalKey,
          version: 1,
          bytes: receipt.result.outputBytes,
          mimeType: receipt.result.outputMimeType,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'watermark.client_applied',
          entityType: 'asset',
          entityId: created.id,
          metadata: {
            sourceAssetId: source.id,
            engine: receipt.result.detection.engine,
            engineVersion: receipt.result.detection.engineVersion,
            rect: receipt.result.detection.rect,
            confidence: receipt.result.confidence,
            capturedAt: receipt.result.capturedAt,
            outputBytes: receipt.result.outputBytes,
            checksum: receipt.result.outputChecksum,
          },
        },
      });
      return created;
    });

    return NextResponse.json({ ok: true, assetId: derivative.id }, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to finalize cleaned asset.');
  }
}
