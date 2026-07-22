import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  job: { create: vi.fn(), findMany: vi.fn() },
  provider: { findMany: vi.fn() },
  providerModel: { findMany: vi.fn() },
  project: { findFirst: vi.fn() },
  creditLedger: { findMany: vi.fn() },
  auditLog: { create: vi.fn().mockResolvedValue({}) },
  queueOutbox: { create: vi.fn(), update: vi.fn() },
  $transaction: vi.fn(async (callback) => callback(prismaMock)),
}));

const queueMock = vi.hoisted(() => ({
  enqueue: vi.fn(),
  QueueName: { generation: 'generation', watermarkImage: 'watermark-image', watermarkVideo: 'watermark-video' },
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

  it('rejects watermark removal without attestation before any reservation', async () => {
    const { POST: postJob } = await import('../../applications/web/src/app/api/jobs/route');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_wm', name: 'mock-watermark-remove', capability: 'remove_visible_watermark', creditCost: 6, enabled: true },
    ]);

    const request = new Request('http://localhost/api/jobs', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.9' },
      body: JSON.stringify({
        userId: 'demo-user',
        projectId: 'project_1',
        prompt: 'Remove the visible watermark from this asset.',
        modelId: 'mock-watermark-remove',
        parameters: { inputKind: 'image' },
      }),
    });

    const response = await postJob(request);
    const payload = await response.json();

    expect(response.status).toBe(422);
    expect(payload.error).toMatch(/attestation|permission/i);
    // No job should be created when attestation is missing.
    expect(prismaMock.job.create).not.toHaveBeenCalled();
  });

  it('queues the local watermark engine without requiring a provider model', async () => {
    const { POST: postJob } = await import('../../applications/web/src/app/api/jobs/route');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1', workspaceId: null });
    prismaMock.job.create.mockResolvedValueOnce({
      id: 'job_local_wm',
      projectId: 'project_1',
      status: 'QUEUED',
      type: 'MEDIA_PROCESS',
      modelId: 'watermark-engine',
      costCredits: 0,
      createdAt: new Date('2026-07-20T00:00:00.000Z'),
    });

    const request = new Request('http://localhost/api/jobs', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.11' },
      body: JSON.stringify({
        userId: 'demo-user',
        projectId: 'project_1',
        prompt: 'Remove the visible watermark from this asset.',
        modelId: 'watermark-engine',
        inputAssetId: 'asset_wm_local',
        inputKind: 'image',
        attestation_accepted: true,
      }),
    });

    const response = await postJob(request);
    const payload = await response.json();

    expect(response.status).toBe(201);
    expect(payload.job).toMatchObject({
      id: 'job_local_wm',
      modelId: 'watermark-engine',
      type: 'MEDIA_PROCESS',
    });
    expect(prismaMock.providerModel.findMany).not.toHaveBeenCalled();
    expect(prismaMock.queueOutbox.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ queueName: 'watermark-image', jobName: 'watermark' }),
    });
  });

  it('accepts watermark removal with attestation and persists it on the job input', async () => {
    const { POST: postJob } = await import('../../applications/web/src/app/api/jobs/route');

    prismaMock.project.findFirst.mockResolvedValueOnce({ id: 'project_1' });
    prismaMock.providerModel.findMany.mockResolvedValueOnce([
      { id: 'model_wm', name: 'mock-watermark-remove', capability: 'remove_visible_watermark', creditCost: 6, enabled: true },
    ]);
    prismaMock.job.findMany.mockResolvedValueOnce([]);
    prismaMock.job.create.mockResolvedValueOnce({
      id: 'job_wm',
      projectId: 'project_1',
      status: 'QUEUED',
      type: 'GENERATION',
      modelId: 'mock-watermark-remove',
      costCredits: 6,
      createdAt: new Date('2026-07-12T10:00:00.000Z'),
    });

    const request = new Request('http://localhost/api/jobs', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.10' },
      body: JSON.stringify({
        userId: 'demo-user',
        projectId: 'project_1',
        prompt: 'Remove the visible watermark from this asset.',
        modelId: 'mock-watermark-remove',
        inputAssetId: 'asset_wm_1',
        inputKind: 'video',
        parameters: { attestation_accepted: true },
      }),
    });

    const response = await postJob(request);
    const payload = await response.json();

    expect(response.status).toBe(201);
    const createdInput = prismaMock.job.create.mock.calls[0][0].data.input;
    expect(createdInput.attestation.accepted).toBe(true);
    expect(createdInput.attestation.clientIpHash).toMatch(/^[0-9a-f]{64}$/);
    expect(payload.job.modelId).toBe('mock-watermark-remove');
    expect(prismaMock.queueOutbox.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ queueName: 'watermark-video', jobName: 'watermark' }),
    });
    expect(queueMock.enqueue).toHaveBeenCalledWith(
      'watermark-video',
      'watermark',
      expect.objectContaining({ jobId: 'job_wm' }),
      expect.any(Object),
    );
  });
});
