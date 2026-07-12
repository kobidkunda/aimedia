import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  processors: {} as Record<string, (job: { id?: string; data: { jobId: string; authorization: { actorId: string; workspaceId: string | null; capability: 'project.write' } } }) => Promise<void>>,
}));

const prismaMock = vi.hoisted(() => ({
  job: { findUnique: vi.fn(), update: vi.fn() },
  queueEvent: { create: vi.fn() },
}));
const authorizeJob = vi.hoisted(() => vi.fn());
const billing = vi.hoisted(() => ({ reserveSpend: vi.fn(), releaseReservation: vi.fn(), settleReservation: vi.fn() }));
const generate = vi.hoisted(() => vi.fn(async () => ({ provider: 'provider', outputUrls: ['output'] })));
const ai = vi.hoisted(() => ({
  planGeneration: vi.fn(async () => ({
    estimatedCredits: 1,
    routed: { creditCost: 1, providerId: 'provider', modelName: 'model', adapter: { generate } },
  })),
  applyProviderOutcome: vi.fn(),
}));
const media = vi.hoisted(() => ({
  withTempDir: vi.fn(async (callback: (dir: string) => unknown) => callback('/tmp/test')),
  transcodeVideo: vi.fn(async () => '/tmp/output.mp4'),
  exportToPreset: vi.fn(), generateThumbnail: vi.fn(), imageMetadata: vi.fn(), probeMedia: vi.fn(), resizeImage: vi.fn(), trimVideo: vi.fn(),
}));

vi.mock('@iss/config', () => ({ default: () => ({ JOB_CONCURRENCY_GENERATION: 1, JOB_CONCURRENCY_MEDIA: 1 }) }));
vi.mock('@iss/db', () => ({ default: prismaMock }));
vi.mock('@iss/auth', () => ({
  authorizeJob,
  WorkspaceAuthorizationError: class WorkspaceAuthorizationError extends Error {
    readonly code: string;
    readonly status: number;
    constructor(code = 'WORKSPACE_PERMISSION_DENIED', status = 403) { super(code); this.code = code; this.status = status; }
  },
}));
vi.mock('@iss/billing', () => billing);
vi.mock('@iss/ai-gateway', () => ai);
vi.mock('@iss/media', () => media);
vi.mock('@iss/observability', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@iss/queue', () => ({
  QueueName: { generation: 'generation', media: 'media' },
  makeWorker: vi.fn((name: string, processor: typeof state.processors[string]) => { state.processors[name] = processor; }),
}));

await import('../../applications/worker-generation/src/index.js');
await import('../../applications/worker-media/src/index.js');

const authorization = { actorId: 'actor-1', workspaceId: 'workspace-1', capability: 'project.write' as const };
const record = (type: 'GENERATION' | 'MEDIA') => ({
  id: 'job-1', projectId: 'project-1', type, status: 'QUEUED', startedAt: null, costCredits: 1,
  input: type === 'GENERATION' ? { prompt: 'hello' } : { operation: 'transcode', inputPath: '/input.mp4' },
  project: { id: 'project-1', ownerId: 'owner-1', workspaceId: 'workspace-1' },
});

describe.each([['generation', 'GENERATION'], ['media', 'MEDIA']] as const)('%s worker authorization', (queue, type) => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.queueEvent.create.mockResolvedValue({});
    prismaMock.job.update.mockResolvedValue({});
    prismaMock.job.findUnique.mockResolvedValue(record(type));
    authorizeJob.mockResolvedValue(record(type));
  });

  it('rechecks authorization before RUNNING and processing side effects', async () => {
    await state.processors[queue]!({ id: 'bull-1', data: { jobId: 'job-1', authorization } });

    expect(authorizeJob).toHaveBeenCalledWith('actor-1', 'job-1', 'project.write');
    expect(authorizeJob.mock.invocationCallOrder[0]).toBeLessThan(prismaMock.job.update.mock.invocationCallOrder[0]!);
    if (queue === 'generation') expect(generate).toHaveBeenCalledOnce();
    else expect(media.withTempDir).toHaveBeenCalledOnce();
  });

  it('stops revoked work without RUNNING, credit, provider, media, or output side effects', async () => {
    authorizeJob.mockRejectedValueOnce(new Error('revoked'));

    await expect(state.processors[queue]!({ data: { jobId: 'job-1', authorization } })).rejects.toThrow('revoked');

    expect(prismaMock.job.update).toHaveBeenCalledTimes(1);
    expect(prismaMock.job.update).toHaveBeenCalledWith({ where: { id: 'job-1' }, data: expect.objectContaining({ status: 'FAILED', error: 'Authorization denied' }) });
    expect(billing.reserveSpend).not.toHaveBeenCalled();
    expect(billing.settleReservation).not.toHaveBeenCalled();
    expect(billing.releaseReservation).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
    expect(media.withTempDir).not.toHaveBeenCalled();
    expect(prismaMock.queueEvent.create).toHaveBeenCalledWith({ data: expect.objectContaining({ jobId: 'job-1', kind: 'authorization.denied' }) });
  });

  it('denies when the authoritative workspace changed after submission', async () => {
    authorizeJob.mockResolvedValueOnce({ ...record(type), project: { ...record(type).project, workspaceId: 'workspace-2' } });

    await expect(state.processors[queue]!({ data: { jobId: 'job-1', authorization } })).rejects.toMatchObject({ code: 'WORKSPACE_CONTEXT_MISMATCH', status: 403 });

    expect(prismaMock.job.update).toHaveBeenCalledTimes(1);
    expect(prismaMock.job.update).toHaveBeenCalledWith({ where: { id: 'job-1' }, data: expect.objectContaining({ status: 'FAILED', error: 'Authorization denied' }) });
    expect(billing.reserveSpend).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
    expect(media.withTempDir).not.toHaveBeenCalled();
  });
});
