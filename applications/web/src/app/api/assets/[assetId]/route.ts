import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { bucketForAssetStorageKey, signedDownloadUrl } from '@iss/storage';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../lib/api-auth';

export async function GET(request: Request, context: { params: Promise<{ assetId: string }> }) {
  try {
    const { assetId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const asset = await prisma.asset.findFirst({
      where: { id: assetId, deletedAt: null },
      include: { versions: { orderBy: { version: 'desc' }, take: 5 } },
    });
    if (!asset) return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    await authorizeProjectAccess(user.id, asset.projectId, 'project.read');

    const url = new URL(request.url);
    if (url.searchParams.get('download') === '1') {
      if (asset.status !== 'ACTIVE') {
        return NextResponse.json({ error: 'Asset is still being prepared.' }, { status: 409 });
      }
      const bucket = bucketForAssetStorageKey(asset.storageKey);
      const { url: downloadUrl } = await signedDownloadUrl(bucket, asset.storageKey, 3600);
      return NextResponse.json({ url: downloadUrl });
    }

    return NextResponse.json({
      asset: {
        id: asset.id,
        projectId: asset.projectId,
        kind: asset.kind,
        status: asset.status,
        mimeType: asset.mimeType,
        bytes: asset.bytes,
        width: asset.width,
        height: asset.height,
        checksum: asset.checksum,
        storageKey: asset.storageKey,
        createdAt: asset.createdAt.toISOString(),
        versions: asset.versions.map((v) => ({ version: v.version, bytes: v.bytes, mimeType: v.mimeType })),
      },
    });
  } catch (error) { return apiError(error, 'Unable to load asset.'); }
}

export async function PATCH(request: Request, context: { params: Promise<{ assetId: string }> }) {
  try {
    const { assetId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const asset = await prisma.asset.findFirst({ where: { id: assetId } });
    if (!asset) return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    await authorizeProjectAccess(user.id, asset.projectId, 'project.write');

    const action = typeof body.action === 'string' ? body.action : null;
    if (action === 'soft_delete') {
      await prisma.asset.update({ where: { id: assetId }, data: { deletedAt: new Date(), status: 'DELETED' } });
      return NextResponse.json({ ok: true });
    }
    if (action === 'restore') {
      await prisma.asset.update({ where: { id: assetId }, data: { deletedAt: null, status: 'ACTIVE' } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'action required.' }, { status: 400 });
  } catch (error) { return apiError(error, 'Unable to update asset.'); }
}
