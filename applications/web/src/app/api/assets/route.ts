import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { safeFilename } from '@iss/security';
import { apiError, authorizeProjectAccess, requireCapability, resolveApiUser } from '../../../lib/api-auth';

const MAX_UPLOAD_BYTES = 5_000_000_000;
const ALLOWED_KINDS = new Set(['IMAGE', 'VIDEO', 'AUDIO', 'DOCUMENT', 'OTHER']);
const ALLOWED_MIME_PREFIXES = ['image/', 'video/', 'audio/', 'application/pdf', 'text/plain'];

async function authorizeProjectAssets(userId: string, projectId: string, capability: 'asset.read' | 'asset.write') {
  const project = await authorizeProjectAccess(userId, projectId, 'project.read');
  if (project.workspaceId) await requireCapability(userId, project.workspaceId, capability);
}

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseBytes(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

function serializeAsset(asset: any) {
  return {
    id: asset.id,
    projectId: asset.projectId,
    kind: asset.kind,
    status: asset.status,
    storageKey: asset.storageKey,
    mimeType: asset.mimeType,
    bytes: asset.bytes,
    checksum: asset.checksum,
    metadata: asset.metadata,
    createdAt: asset.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const projectId = requiredString(url.searchParams.get('projectId'));
    const search = requiredString(url.searchParams.get('q'));
    const kind = requiredString(url.searchParams.get('kind'))?.toUpperCase();
    const tag = requiredString(url.searchParams.get('tag'));
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required.' }, { status: 400 });
    }

    await authorizeProjectAssets(user.id, projectId, 'asset.read');

    const assets = await prisma.asset.findMany({
      where: {
        projectId,
        deletedAt: null,
        ...(kind ? { kind: kind as any } : {}),
        ...(search
          ? {
              OR: [
                { mimeType: { contains: search, mode: 'insensitive' as const } },
                { storageKey: { contains: search, mode: 'insensitive' as const } },
              ],
            }
          : {}),
       ...(tag
         ? {
             tags: {
                some: { label: { equals: tag, mode: 'insensitive' as const } },
              },
            }
         : {}),
     },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

   return NextResponse.json({
      assets: assets.map((a) => serializeAsset(a)),
    });
  } catch (error) {
    return apiError(error, 'Unable to load assets.');
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const projectId = requiredString(body.projectId);
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const fileName = requiredString(body.fileName) ?? requiredString(body.filename);
    const mimeType = requiredString(body.mimeType);
    const bytes = parseBytes(body.bytes);
    const requestedKind = requiredString(body.kind)?.toUpperCase();
    const kind = requestedKind && ALLOWED_KINDS.has(requestedKind) ? requestedKind : undefined;
    const checksum = requiredString(body.checksum);

    if (!projectId || !fileName || !mimeType || !bytes || !kind) {
      return NextResponse.json({ error: 'projectId, kind, fileName, mimeType, and bytes are required.' }, { status: 400 });
    }

    if (bytes > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File exceeds the maximum supported upload size.' }, { status: 413 });
    }

    if (!ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix))) {
      return NextResponse.json({ error: 'Unsupported media type.' }, { status: 415 });
    }

    await authorizeProjectAssets(user.id, projectId, 'asset.write');

    const storageKey = `projects/${projectId}/assets/${crypto.randomUUID()}/${safeFilename(fileName)}`;
    const asset = await prisma.asset.create({
      data: {
        projectId,
        kind: kind as never,
        storageKey,
        mimeType,
        bytes,
        checksum: checksum ?? null,
        metadata: { uploadStatus: 'pending', fileName },
      },
    });

    return NextResponse.json({ asset: serializeAsset(asset), upload: { storageKey } }, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to create asset.');
  }
}
