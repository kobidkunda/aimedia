import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { bucketForAssetStorageKey, getObject } from '@iss/storage';
import { inspectImageWatermark } from '@iss/watermark-engine/image';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../lib/api-auth';

/**
 * Proxy for visible-watermark detection. Authenticates the user, verifies they
 * own the input asset, reads its durable object bytes, and delegates image
 * inspection to the public upstream SDK. No arbitrary browser URL is ever
 * fetched, so the endpoint remains SSRF-safe.
 */
export async function POST(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const body = (await request.json()) as Record<string, unknown>;
    const assetId = typeof body.assetId === 'string' ? body.assetId : '';
    if (!assetId) {
      return NextResponse.json({ error: 'assetId is required.' }, { status: 400 });
    }

    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    await authorizeProjectAccess(user.id, asset.projectId, 'project.read');
    if (asset.mimeType !== 'image/png' && asset.mimeType !== 'image/jpeg' && asset.mimeType !== 'image/webp') {
      return NextResponse.json({ error: 'Watermark detection supports PNG, JPEG, and WebP images.' }, { status: 400 });
    }

    const bucket = bucketForAssetStorageKey(asset.storageKey);
    const object = await getObject(bucket, asset.storageKey);
    if (!object.Body) throw new Error('Stored asset has no readable body.');
    const input = Buffer.from(await object.Body.transformToByteArray());

    const result = await inspectImageWatermark({
      input,
      mimeType: asset.mimeType,
      outputFormat: asset.mimeType === 'image/jpeg' ? 'jpeg' : asset.mimeType === 'image/webp' ? 'webp' : 'png',
    });
    const position = result.metadata.watermarkPosition;

    return NextResponse.json({
      detected: result.metadata.applied && position !== null,
      confidence: result.confidence ?? 0,
      rect: position ? {
        x: position.x / result.width,
        y: position.y / result.height,
        w: position.width / result.width,
        h: position.height / result.height,
      } : null,
      profileId: 'gemini-visible-v1',
      profileVersion: 'watermark-v1',
    });
  } catch (error) {
    return apiError(error, 'Unable to detect watermark.');
  }
}
