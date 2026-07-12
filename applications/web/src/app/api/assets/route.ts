import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { safeFilename } from '@iss/security';

const MAX_UPLOAD_BYTES = 5_000_000_000;
const ALLOWED_KINDS = new Set(['IMAGE', 'VIDEO', 'AUDIO', 'DOCUMENT', 'OTHER']);
const ALLOWED_MIME_PREFIXES = ['image/', 'video/', 'audio/', 'application/pdf', 'text/plain'];

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseBytes(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

function serializeAsset(asset: {
  id: string;
  projectId: string;
  kind: string;
  storageKey: string;
  mimeType: string;
  bytes: number;
  checksum: string | null;
  createdAt: Date;
}) {
  return {
    id: asset.id,
    projectId: asset.projectId,
    kind: asset.kind,
    storageKey: asset.storageKey,
    mimeType: asset.mimeType,
    bytes: asset.bytes,
    checksum: asset.checksum,
    createdAt: asset.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const projectId = requiredString(url.searchParams.get('projectId'));
    const userId = requiredString(url.searchParams.get('userId'));

    if (!projectId || !userId) {
      return NextResponse.json({ error: 'projectId and userId are required.' }, { status: 400 });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, ownerId: userId },
      select: { id: true },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 403 });
    }

    const assets = await prisma.asset.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ assets: assets.map(serializeAsset) });
  } catch (error) {
    console.error('assets_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load assets.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const projectId = requiredString(body.projectId);
    const userId = requiredString(body.userId);
    const fileName = requiredString(body.fileName);
    const mimeType = requiredString(body.mimeType);
    const bytes = parseBytes(body.bytes);
    const requestedKind = requiredString(body.kind)?.toUpperCase();
    const kind = requestedKind && ALLOWED_KINDS.has(requestedKind) ? requestedKind : undefined;
    const checksum = requiredString(body.checksum);

    if (!projectId || !userId || !fileName || !mimeType || !bytes || !kind) {
      return NextResponse.json({ error: 'projectId, userId, kind, fileName, mimeType, and bytes are required.' }, { status: 400 });
    }

    if (bytes > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File exceeds the maximum supported upload size.' }, { status: 413 });
    }

    if (!ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix))) {
      return NextResponse.json({ error: 'Unsupported media type.' }, { status: 415 });
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, ownerId: userId },
      select: { id: true },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 403 });
    }

    const storageKey = `projects/${projectId}/assets/${crypto.randomUUID()}/${safeFilename(fileName)}`;
    const asset = await prisma.asset.create({
      data: {
        projectId,
        kind: kind as never,
        storageKey,
        mimeType,
        bytes,
        checksum: checksum ?? null,
        metadata: { uploadStatus: 'pending' },
      },
    });

    return NextResponse.json({ asset: serializeAsset(asset), upload: { storageKey } }, { status: 201 });
  } catch (error) {
    console.error('asset_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create asset.' }, { status: 500 });
  }
}
