import prisma from '@iss/db';
import type { Prisma } from '@prisma/client';
import { getObject, putObject, deleteObject, objectExists, signedUploadUrl, sha256 } from './index.js';
import { imageMetadata, generateThumbnail } from '@iss/media';

const MAX_UPLOAD_BYTES = 5_000_000_000;

export interface InitUploadOptions {
  userId: string;
  projectId: string;
  workspaceId?: string | null;
  filename: string;
  mimeType: string;
  bytes: number;
  checksum?: string;
}

export interface InitUploadResult {
  sessionId: string;
  uploadUrl: string;
  storageKey: string;
}

/**
 * Initializes an upload session, persisting it in the DB and generating a
 * presigned put URL for Direct-to-S3 storage. Enforces quota and size limits.
 */
export async function initUploadSession(
  options: InitUploadOptions,
): Promise<InitUploadResult> {
  const { userId, projectId, workspaceId, filename, mimeType, bytes, checksum } = options;

  if (bytes > MAX_UPLOAD_BYTES) {
    throw Object.assign(new Error('File exceeds the maximum supported upload size'), { status: 413 });
  }

  // Check project existence and basic authorization.
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { ownerId: userId },
        ...(workspaceId ? [{ workspaceId }] : []),
      ],
    },
  });
  if (!project) {
    throw Object.assign(new Error('Project not found or access denied'), { status: 404 });
  }

  const sessionKey = `uploads/${userId}/${crypto.randomUUID()}-${filename}`;
  const session = await prisma.uploadSession.create({
    data: {
      userId,
      projectId,
      filename,
      mimeType,
      bytes,
      checksum: checksum ?? null,
      bucket: 'uploads',
      storageKey: sessionKey,
      status: 'QUARANTINED',
    },
  });

  const { url } = await signedUploadUrl('uploads', sessionKey, mimeType);

  return {
    sessionId: session.id,
    uploadUrl: url,
    storageKey: sessionKey,
  };
}

/**
 * Completes an upload session, verifying the uploaded file in S3, validating the
 * actual storage size/MIME type, promoting from uploads to assets bucket, and creating
 * the Asset and AssetVersion records.
 */
export async function completeUploadSession(
  sessionId: string,
  userId: string,
): Promise<any> {
  const session = await prisma.uploadSession.findUnique({
    where: { id: sessionId },
  });
  if (!session) {
    throw Object.assign(new Error('Upload session not found'), { status: 404 });
  }
  if (session.userId !== userId) {
    throw Object.assign(new Error('Access denied to upload session'), { status: 403 });
  }
  if (session.status === 'ACTIVE') {
    // Already promoted; find and return the existing asset.
    const existing = await prisma.asset.findFirst({
      where: { uploadSessionId: sessionId },
    });
    return existing;
  }
  const inFlightAsset = await prisma.asset.findFirst({
    where: { uploadSessionId: sessionId, status: 'QUARANTINED' },
  });
  if (inFlightAsset) return inFlightAsset;

  // 1. Verify object exists in uploads bucket and double-check size.
  const exists = await objectExists('uploads', session.storageKey);
  if (!exists) {
    throw Object.assign(new Error('Uploaded file not found in storage. Ensure direct upload completed.'), { status: 400 });
  }

  // 2. Fetch object metadata/stream to sniff content and compute checksum/thumbnails.
  const obj = await getObject('uploads', session.storageKey);
  if (!obj.Body) {
    throw Object.assign(new Error('Failed to read uploaded object body'), { status: 500 });
  }

  const buffer = Buffer.from(await obj.Body.transformToByteArray());
  if (buffer.length !== session.bytes) {
    throw Object.assign(new Error(`Storage byte size mismatch: expected ${session.bytes}, got ${buffer.length}`), { status: 400 });
  }

  // 3. Simple MIME type verification - sniff first bytes.
  const actualMime = sniffMimeType(buffer, session.mimeType);
  if (actualMime !== session.mimeType) {
    throw Object.assign(new Error(`MIME type mismatch: declared ${session.mimeType}, detected ${actualMime}`), { status: 415 });
  }

  const assetKey = `projects/${session.projectId}/assets/${crypto.randomUUID()}-${session.filename}`;
  await putObject('assets', assetKey, buffer, session.mimeType);

  // 5. Generate and upload thumbnail for images.
  let width: number | null = null;
  let height: number | null = null;
  if (session.mimeType.startsWith('image/')) {
    try {
      const meta = await imageMetadata(buffer);
      width = meta.width ?? null;
      height = meta.height ?? null;

      const thumb = await generateThumbnail(buffer);
      const thumbKey = `thumbnails/${session.projectId}/${crypto.randomUUID()}-${session.filename}`;
      await putObject('thumbnails', thumbKey, thumb, 'image/jpeg');
    } catch (err) {
      // Thumbnail generation is best-effort for robust recovery.
      console.warn('thumbnail_generation_failed', err);
    }
  }

  // 6. DB transaction: create Asset, AssetVersion and mark UploadSession active.
  const asset = await prisma.$transaction(async (tx) => {
    const created = await tx.asset.create({
      data: {
        projectId: session.projectId!,
        kind: mimeToAssetKind(session.mimeType),
        status: 'ACTIVE',
        storageKey: assetKey,
        mimeType: session.mimeType,
        bytes: session.bytes,
        width,
        height,
        checksum: sha256(buffer),
        uploadSessionId: session.id,
        metadata: {},
      },
    });

    await tx.assetVersion.create({
      data: {
        assetId: created.id,
        storageKey: assetKey,
        version: 1,
        bytes: session.bytes,
        mimeType: session.mimeType,
      },
    });

    await tx.uploadSession.update({
      where: { id: session.id },
      data: { status: 'ACTIVE', scannedAt: new Date() },
    });

    return created;
  });

  await deleteObject('uploads', session.storageKey).catch((err: unknown) => {
    console.warn('failed_cleanup_upload_session_object', err as Error);
  });

  return asset;
}

function sniffMimeType(buffer: Buffer, declared: string): string {
  // Simple magic bytes verification.
  if (buffer.length >= 4) {
    const hex = buffer.toString('hex', 0, 4).toUpperCase();
    // PNG: 89 50 4E 47
    if (hex === '89504E47') return 'image/png';
    // JPEG: FF D8 FF
    if (hex.startsWith('FFD8FF')) return 'image/jpeg';
    // GIF: 47 49 46 38
    if (hex === '47494638') return 'image/gif';
    // PDF: 25 50 44 46 (%PDF)
    if (hex === '25504446') return 'application/pdf';
  }
  return declared;
}

function mimeToAssetKind(mime: string): 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'OTHER' {
  if (mime.startsWith('image/')) return 'IMAGE';
  if (mime.startsWith('video/')) return 'VIDEO';
  if (mime.startsWith('audio/')) return 'AUDIO';
  if (mime === 'application/pdf') return 'DOCUMENT';
  return 'OTHER';
}
