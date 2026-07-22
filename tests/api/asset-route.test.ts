import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  asset: {
    findFirst: vi.fn(),
    update: vi.fn(),
  },
}));
const resolveApiUser = vi.hoisted(() => vi.fn());
const authorizeProjectAccess = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/storage', () => ({
  bucketForAssetStorageKey: vi.fn(),
  signedDownloadUrl: vi.fn(),
}));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((_error, message) => Response.json({ error: message }, { status: 500 })),
  authorizeProjectAccess,
  resolveApiUser,
}));

describe('asset route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'user-1', role: 'USER', fromSession: false });
    authorizeProjectAccess.mockResolvedValue({ id: 'project-1' });
    prisma.asset.findFirst.mockResolvedValue({
      id: 'asset-1',
      projectId: 'project-1',
      deletedAt: new Date('2026-07-20T00:00:00.000Z'),
    });
    prisma.asset.update.mockResolvedValue({ id: 'asset-1' });
  });

  it('restores an authorized soft-deleted asset', async () => {
    const { PATCH } = await import('../../applications/web/src/app/api/assets/[assetId]/route');

    const response = await PATCH(
      new Request('http://localhost/api/assets/asset-1', {
        method: 'PATCH',
        body: JSON.stringify({ action: 'restore' }),
      }),
      { params: Promise.resolve({ assetId: 'asset-1' }) },
    );

    expect(response.status).toBe(200);
    expect(prisma.asset.findFirst).toHaveBeenCalledWith({ where: { id: 'asset-1' } });
    expect(authorizeProjectAccess).toHaveBeenCalledWith('user-1', 'project-1', 'project.write');
    expect(prisma.asset.update).toHaveBeenCalledWith({
      where: { id: 'asset-1' },
      data: { deletedAt: null, status: 'ACTIVE' },
    });
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('does not create a download URL for a quarantined asset', async () => {
    prisma.asset.findFirst.mockResolvedValueOnce({
      id: 'asset-1',
      projectId: 'project-1',
      status: 'QUARANTINED',
      deletedAt: null,
      versions: [],
    });
    const { GET } = await import('../../applications/web/src/app/api/assets/[assetId]/route');

    const response = await GET(
      new Request('http://localhost/api/assets/asset-1?download=1'),
      { params: Promise.resolve({ assetId: 'asset-1' }) },
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({ error: 'Asset is still being prepared.' });
  });
});
