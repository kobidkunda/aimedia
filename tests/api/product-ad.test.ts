import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  productAdDraft: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
  },
}));

const authorizeProjectAccess = vi.hoisted(() => vi.fn());
const accessibleWorkspaceIds = vi.hoisted(() => vi.fn());
const resolveApiUser = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((_error, message) => Response.json({ error: message }, { status: 500 })),
  authorizeProjectAccess,
  accessibleWorkspaceIds,
  resolveApiUser,
}));

const emptyPayload = {
  step: 'Product',
  product: {
    name: '',
    brand: '',
    category: '',
    price: 0,
    offer: '',
    features: '',
    websiteUrl: '',
    imageAssetId: null,
    imageUrl: '',
    approvedClaims: '',
    prohibitedClaims: '',
  },
  campaign: {
    objective: 'launch',
    audience: '',
    ageGroup: '',
    geography: '',
    language: 'English',
    platform: 'instagram-reel',
    duration: '15s',
    tone: 'premium',
    offer: '',
    cta: '',
    website: '',
    phone: '',
    legalDisclaimer: '',
    brandKitId: null,
    outputTargets: ['reel'],
  },
  concepts: [],
  selectedConcept: null,
  storyboard: { scenes: [] },
  generation: { jobs: [] },
  exportSettings: {
    codec: 'H.264',
    resolution: '720p',
    frameRate: '30',
    bitrate: 'standard',
    audio: true,
    captions: false,
  },
};

const draft = {
  id: 'draft-1',
  projectId: 'project-1',
  payload: emptyPayload,
  version: 1,
  createdAt: new Date('2026-07-14T00:00:00.000Z'),
  updatedAt: new Date('2026-07-14T00:00:00.000Z'),
};

describe('product ad draft API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'user-1', role: 'USER', fromSession: false });
    accessibleWorkspaceIds.mockResolvedValue([]);
    authorizeProjectAccess.mockResolvedValue({
      id: 'project-1',
      ownerId: 'user-1',
      workspaceId: null,
    });
    prisma.productAdDraft.findMany.mockResolvedValue([]);
    prisma.productAdDraft.findUnique.mockResolvedValue(null);
    prisma.productAdDraft.create.mockResolvedValue(draft);
    prisma.productAdDraft.updateMany.mockResolvedValue({ count: 1 });
  });

  it('creates a durable empty draft for an authorized project', async () => {
    const { POST } = await import('../../applications/web/src/app/api/product-ad/drafts/route');
    const response = await POST(new Request('http://localhost/api/product-ad/drafts', {
      method: 'POST',
      body: JSON.stringify({ projectId: 'project-1' }),
    }));

    expect(response.status).toBe(201);
    expect(prisma.productAdDraft.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        projectId: 'project-1',
        ownerId: 'user-1',
        payload: expect.objectContaining({ step: 'Product' }),
      }),
    }));
  });

  it('rejects stale autosaves without overwriting a newer draft', async () => {
    prisma.productAdDraft.updateMany.mockResolvedValueOnce({ count: 0 });
    prisma.productAdDraft.findUnique.mockResolvedValueOnce({
      ...draft,
      version: 2,
    });

    const { PATCH } = await import('../../applications/web/src/app/api/product-ad/drafts/route');
    const response = await PATCH(new Request('http://localhost/api/product-ad/drafts', {
      method: 'PATCH',
      body: JSON.stringify({ projectId: 'project-1', version: 1, payload: emptyPayload }),
    }));
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.draft.version).toBe(2);
  });

  it('rejects malformed draft payloads before persistence', async () => {
    const { PATCH } = await import('../../applications/web/src/app/api/product-ad/drafts/route');
    const response = await PATCH(new Request('http://localhost/api/product-ad/drafts', {
      method: 'PATCH',
      body: JSON.stringify({ projectId: 'project-1', version: 1, payload: { product: { name: 42 } } }),
    }));

    expect(response.status).toBe(400);
    expect(prisma.productAdDraft.updateMany).not.toHaveBeenCalled();
  });
});
