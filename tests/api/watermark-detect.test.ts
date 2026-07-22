import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  asset: { findUnique: vi.fn() },
}));
const getObject = vi.hoisted(() => vi.fn());
const resolveApiUser = vi.hoisted(() => vi.fn());
const authorizeProjectAccess = vi.hoisted(() => vi.fn());
const inspectImageWatermark = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/storage', () => ({
  bucketForAssetStorageKey: vi.fn(() => 'assets'),
  getObject,
}));
vi.mock('@iss/watermark-engine/image', () => ({ inspectImageWatermark }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((error, message) => Response.json({
    error: message,
    details: error instanceof Error ? error.message : String(error),
  }, { status: 500 })),
  authorizeProjectAccess,
  resolveApiUser,
}));

describe('watermark detection API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'user-1', role: 'USER', fromSession: false });
    prisma.asset.findUnique.mockResolvedValue({
      id: 'asset-1',
      projectId: 'project-1',
      storageKey: 'projects/project-1/assets/input.png',
      mimeType: 'image/png',
    });
    getObject.mockResolvedValue({ Body: { transformToByteArray: vi.fn().mockResolvedValue(Uint8Array.from([1, 2, 3])) } });
    inspectImageWatermark.mockResolvedValue({
      width: 1000,
      height: 800,
      confidence: 0.91,
      metadata: {
        applied: true,
        watermarkPosition: { x: 800, y: 640, width: 100, height: 80 },
      },
    });
  });

  it('derives detection from the authorized persisted object bytes', async () => {
    const { POST } = await import('../../applications/web/src/app/api/watermark/detect/route');

    const response = await POST(new Request('http://localhost/api/watermark/detect', {
      method: 'POST',
      body: JSON.stringify({ assetId: 'asset-1', inputKind: 'image' }),
    }));

    expect(response.status, await response.clone().text()).toBe(200);
    expect(authorizeProjectAccess).toHaveBeenCalledWith('user-1', 'project-1', 'project.read');
    expect(getObject).toHaveBeenCalledWith('assets', 'projects/project-1/assets/input.png');
    expect(inspectImageWatermark).toHaveBeenCalledWith(expect.objectContaining({
      mimeType: 'image/png',
      input: Buffer.from([1, 2, 3]),
    }));
    await expect(response.json()).resolves.toMatchObject({
      detected: true,
      confidence: 0.91,
      rect: { x: 0.8, y: 0.8, w: 0.1, h: 0.1 },
    });
  });

  it('does not report a fabricated negative result when storage has no body', async () => {
    getObject.mockResolvedValueOnce({ Body: undefined });
    const { POST } = await import('../../applications/web/src/app/api/watermark/detect/route');

    const response = await POST(new Request('http://localhost/api/watermark/detect', {
      method: 'POST',
      body: JSON.stringify({ assetId: 'asset-1', inputKind: 'image' }),
    }));

    expect(response.status).toBe(500);
    expect(inspectImageWatermark).not.toHaveBeenCalled();
  });

  it('rejects an unsupported stored image MIME type before invoking the engine', async () => {
    prisma.asset.findUnique.mockResolvedValueOnce({
      id: 'asset-gif',
      projectId: 'project-1',
      storageKey: 'projects/project-1/assets/input.gif',
      mimeType: 'image/gif',
    });
    const { POST } = await import('../../applications/web/src/app/api/watermark/detect/route');

    const response = await POST(new Request('http://localhost/api/watermark/detect', {
      method: 'POST',
      body: JSON.stringify({ assetId: 'asset-gif', inputKind: 'image' }),
    }));

    expect(response.status).toBe(400);
    expect(inspectImageWatermark).not.toHaveBeenCalled();
  });
});
