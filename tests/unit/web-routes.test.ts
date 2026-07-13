import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  job: { create: vi.fn(), findMany: vi.fn() },
  provider: { findMany: vi.fn() },
  providerModel: { findMany: vi.fn() },
  project: { findFirst: vi.fn() },
  creditLedger: { findMany: vi.fn() },
  queueOutbox: { create: vi.fn(), update: vi.fn() },
  $transaction: vi.fn(async (callback) => callback(prismaMock)),
}));

const queueMock = vi.hoisted(() => ({
  enqueue: vi.fn(),
  QueueName: { generation: 'generation' },
}));

vi.mock('@iss/db', () => ({ default: prismaMock }));
vi.mock('@iss/queue', () => queueMock);
vi.mock('@iss/auth', () => ({
  getSessionUser: vi.fn(async () => null),
  authorizeProject: vi.fn(async () => ({ id: 'project_1', workspaceId: null })),
  requireWorkspaceCapability: vi.fn(),
  workspaceAuthorizer: { hasCapability: vi.fn(async () => true) },
  WorkspaceAuthorizationError: class WorkspaceAuthorizationError extends Error {},
  ResourceNotFoundError: class ResourceNotFoundError extends Error { status = 404; },
  signQueueAuthorizationContext: vi.fn((context) => ({ context, signature: 'signed' })),
}));
vi.mock('@iss/providers', () => ({
  validateProviderRequest: vi.fn((input) => ({ ...input, prompt: input.prompt.trim() })),
}));

describe('web route handlers', () => {
  beforeAll(async () => {
    const { installApiAuthTestResolver } = await import('../../applications/web/src/lib/api-auth');
    installApiAuthTestResolver(() => ({ id: 'demo-user', role: 'USER', fromSession: false }));
  });
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.job.findMany.mockReset();
    prismaMock.providerModel.findMany.mockReset();
    prismaMock.project.findFirst.mockReset();
    prismaMock.queueOutbox.create.mockResolvedValue({ id: 'outbox-1' });
    prismaMock.queueOutbox.update.mockResolvedValue({});
    queueMock.enqueue.mockResolvedValue({});
  });

  it('returns a safe, authenticated model catalog without provider internals', async () => {
    const { GET: getProviders } = await import('../../applications/web/src/app/api/providers/route');

    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_1', name: 'mock', capability: 'text_to_image', creditCost: 8, enabled: true, provider: { enabled: true } },
    ]);

    const request = new Request('http://localhost/api/providers');
    const response = await getProviders(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    // Never exposes base URLs, credentials, or provider topology.
    expect(payload).not.toHaveProperty('providers');
    expect(payload.models).toEqual([
      expect.objectContaining({
        id: 'model_1',
        name: 'mock',
        capability: 'text_to_image',
        creditCost: 8,
      }),
    ]);
  });

  it('validates and queues a frontend generation request', async () => {
    const { POST: postJob } = await import('../../applications/web/src/app/api/jobs/route');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_1', name: 'mock', creditCost: 8, enabled: true },
    ]);
    prismaMock.job.findMany.mockResolvedValueOnce([]);
    prismaMock.job.create.mockResolvedValueOnce({
      id: 'job_1',
      projectId: 'project_1',
      status: 'QUEUED',
      type: 'GENERATION',
      modelId: 'mock',
      costCredits: 8,
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const request = new Request('http://localhost/api/jobs', {
      method: 'POST',
      body: JSON.stringify({
        userId: 'demo-user',
        projectId: 'project_1',
        prompt: 'Generate detailed product media for launch.',
        modelId: 'mock',
        costCredits: 8,
      }),
    });

    const response = await postJob(request);
    const payload = await response.json();

    expect(response.status).toBe(201);
    expect(payload.job).toMatchObject({
      status: 'QUEUED',
      modelId: 'mock',
      projectId: 'project_1',
      costCredits: 8,
    });
    expect(payload.job.id).toEqual(expect.any(String));
    expect(payload.job.createdAt).toEqual(expect.any(String));
  });
});
