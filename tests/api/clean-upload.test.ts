import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  asset: { findUnique: vi.fn() },
  $transaction: vi.fn(),
}));
const signedUploadUrl = vi.hoisted(() => vi.fn());
const promoteObject = vi.hoisted(() => vi.fn());
const verifyObject = vi.hoisted(() => vi.fn());
const resolveApiUser = vi.hoisted(() => vi.fn());
const authorizeProjectAccess = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/storage', () => ({ signedUploadUrl, promoteObject, verifyObject }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((_error, message) => Response.json({ error: message }, { status: 500 })),
  authorizeProjectAccess,
  resolveApiUser,
}));

const result = {
  applied: true,
  confidence: 0.99,
  width: 1280,
  height: 720,
  durationMs: 1000,
  outputMimeType: 'video/mp4',
  outputChecksum: 'a'.repeat(64),
  outputBytes: 200,
  detection: {
    rect: { x: 0.8, y: 0.8, w: 0.1, h: 0.1 },
    confidence: 0.99,
    engine: '@pilio/gemini-watermark-remover',
    engineVersion: '1.0.31',
  },
  metrics: {
    insideMaskChanged: true,
    outputChecksumDiffers: true,
    blank: false,
    transparent: false,
    audioPreserved: true,
  },
  capturedAt: '2026-07-21T00:00:00.000Z',
  userAgentHash: 'browser-main-thread',
};

describe('clean browser-output upload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'user-1', role: 'USER', fromSession: false });
    authorizeProjectAccess.mockResolvedValue({ id: 'project-1' });
    prisma.asset.findUnique.mockResolvedValue({
      id: 'source-1',
      projectId: 'project-1',
      kind: 'VIDEO',
      storageKey: 'projects/project-1/assets/source.mp4',
      mimeType: 'video/mp4',
      bytes: 100,
      metadata: {},
    });
    signedUploadUrl.mockResolvedValue({ url: 'http://storage.test/upload', key: 'projects/project-1/uploads/clean-1.mp4' });
    verifyObject.mockResolvedValue({ exists: true, size: 200, contentType: 'video/mp4' });
    promoteObject.mockResolvedValue({ key: 'projects/project-1/assets/clean-1.mp4' });
  });

  it('initializes a scoped direct upload for a browser-created derivative', async () => {
    const { POST } = await import('../../applications/web/src/app/api/assets/clean-upload/route');
    const response = await POST(new Request('http://localhost/api/assets/clean-upload', {
      method: 'POST',
      body: JSON.stringify({ assetId: 'source-1', result }),
    }));

    expect(response.status, await response.clone().text()).toBe(201);
    expect(authorizeProjectAccess).toHaveBeenCalledWith('user-1', 'project-1', 'project.write');
    await expect(response.json()).resolves.toMatchObject({
      uploadUrl: 'http://storage.test/upload',
      sourceAssetId: 'source-1',
    });
  });

  it('creates a new active derivative only after verifying the browser-uploaded object', async () => {
    const assetCreate = vi.fn().mockResolvedValue({ id: 'derived-1' });
    const assetVersionCreate = vi.fn().mockResolvedValue({});
    const auditLogCreate = vi.fn().mockResolvedValue({});
    prisma.$transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      asset: { create: assetCreate },
      assetVersion: { create: assetVersionCreate },
      auditLog: { create: auditLogCreate },
    }));

    const { POST, PUT } = await import('../../applications/web/src/app/api/assets/clean-upload/route');
    const initResponse = await POST(new Request('http://localhost/api/assets/clean-upload', {
      method: 'POST',
      body: JSON.stringify({ assetId: 'source-1', result }),
    }));
    const { uploadReceipt } = await initResponse.json();
    const response = await PUT(new Request('http://localhost/api/assets/clean-upload', {
      method: 'PUT',
      body: JSON.stringify({
        uploadReceipt,
      }),
    }));

    expect(response.status, await response.clone().text()).toBe(201);
    expect(verifyObject).toHaveBeenCalledWith(
      'uploads',
      expect.stringMatching(/^projects\/project-1\/uploads\/clean-[\w-]+\.mp4$/),
      { contentType: 'video/mp4', minBytes: 1, maxBytes: 100 * 1024 * 1024 },
    );
    expect(assetCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        projectId: 'project-1',
        parentAssetId: 'source-1',
        status: 'ACTIVE',
        bytes: 200,
        checksum: 'a'.repeat(64),
      }),
    }));
    expect(assetVersionCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ assetId: 'derived-1', bytes: 200, mimeType: 'video/mp4' }),
    }));
  });
});
