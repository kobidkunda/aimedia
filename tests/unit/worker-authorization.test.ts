import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  processors: {} as Record<string, (job: { id?: string; data: { jobId: string; authorization: { context: { actorId: string; workspaceId: string | null; resourceId: string; capability: 'project.write'; issuedAt: number; nonce: string; version: 1 }; signature: string } } }) => Promise<void>>,
}));

const prismaMock = vi.hoisted(() => ({
  job: { findUnique: vi.fn(), update: vi.fn() },
  queueEvent: { create: vi.fn() },
  $transaction: vi.fn(async (callback) => {
    const tx = {
      asset: { create: vi.fn().mockResolvedValue({ id: 'mock-asset-id' }) },
      assetVersion: { create: vi.fn() },
    };
    return callback(tx);
  }),
}));
const authorizeJob = vi.hoisted(() => vi.fn());
const authorizeAndClaimQueuedJob = vi.hoisted(() => vi.fn());
const billing = vi.hoisted(() => ({ reserveCredits: vi.fn(), releaseCreditReservation: vi.fn(), settleCreditReservation: vi.fn() }));
const generate = vi.hoisted(() => vi.fn(async () => ({ provider: 'provider', outputUrls: ['output'] })));
const ai = vi.hoisted(() => ({
  planGeneration: vi.fn(async () => ({
    estimatedCredits: 1,
    routed: { creditCost: 1, providerId: 'provider', modelName: 'model', adapter: { generate } },
  })),
  applyProviderOutcome: vi.fn(),
  ingestJobOutputs: vi.fn(async () => ({ assetIds: ['asset-1'], settled: true })),
}));
const media = vi.hoisted(() => ({
  withTempDir: vi.fn(async (callback: (dir: string) => unknown) => callback('/tmp/test')),
  transcodeVideo: vi.fn(async (inputPath, outputPath) => {
    const fs = require('node:fs');
    const path = require('node:path');
    const target = outputPath || '/tmp/output.mp4';
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(target, 'dummy');
    return target;
  }),
  exportToPreset: vi.fn(), generateThumbnail: vi.fn(), imageMetadata: vi.fn(), probeMedia: vi.fn(), resizeImage: vi.fn(), trimVideo: vi.fn(),
  WatermarkEngineClient: class WatermarkEngineClient {
    detect = vi.fn();
    process = vi.fn();
  },
}));

vi.mock('@iss/config', () => {
  const configFn = () => ({ JOB_CONCURRENCY_GENERATION: 1, JOB_CONCURRENCY_MEDIA: 1 });
  return { default: configFn, loadEnv: configFn };
});
vi.mock('@iss/db', () => ({ default: prismaMock }));
vi.mock('@iss/auth', () => ({
  authorizeJob,
  authorizeAndClaimQueuedJob,
  WorkspaceAuthorizationError: class WorkspaceAuthorizationError extends Error {
    readonly code: string;
    readonly status: number;
    constructor(code = 'WORKSPACE_PERMISSION_DENIED', status = 403) { super(code); this.code = code; this.status = status; }
  },
}));
vi.mock('@iss/billing', () => billing);
vi.mock('@iss/ai-gateway', () => ai);
vi.mock('@iss/media', () => media);
vi.mock('@iss/media/watermark/engine-client', () => ({
  WatermarkEngineClient: class WatermarkEngineClient {
    process = vi.fn();
  },
}));
vi.mock('@iss/storage', () => ({
  getObject: vi.fn(),
  putObject: vi.fn(),
  sha256: vi.fn(() => 'checksum'),
}));
vi.mock('@iss/observability', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@iss/queue', () => ({
  QueueName: { generation: 'generation', media: 'media' },
  makeWorker: vi.fn((name: string, processor: typeof state.processors[string]) => { state.processors[name] = processor; }),
}));

await import('../../applications/worker-generation/src/index.js');
await import('../../applications/worker-media/src/index.js');

const authorization = { context: { actorId: 'actor-1', workspaceId: 'workspace-1', resourceId: 'job-1', capability: 'project.write' as const, issuedAt: Date.now(), nonce: 'nonce-1', version: 1 as const }, signature: 'signature' };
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
    authorizeAndClaimQueuedJob.mockResolvedValue(true);
    media.probeMedia.mockResolvedValue({ width: 720, height: 1280, durationMs: 10_005 });
  });

  it('rechecks authorization before RUNNING and processing side effects', async () => {
    await state.processors[queue]!({ id: 'bull-1', data: { jobId: 'job-1', authorization } });

    expect(authorizeAndClaimQueuedJob).toHaveBeenCalledWith(expect.objectContaining({ jobId: 'job-1', authorization }));
    if (queue === 'generation') expect(generate).toHaveBeenCalledOnce();
    else {
      expect(media.withTempDir).toHaveBeenCalledOnce();
      expect(media.probeMedia).toHaveBeenCalledWith('/tmp/test/output-job-1.mp4');
    }
  });

  it('stops revoked work without RUNNING, credit, provider, media, or output side effects', async () => {
    authorizeAndClaimQueuedJob.mockRejectedValueOnce(new Error('revoked'));

    await expect(state.processors[queue]!({ data: { jobId: 'job-1', authorization } })).rejects.toThrow('revoked');

    expect(prismaMock.job.update).not.toHaveBeenCalled();
    expect(billing.reserveCredits).not.toHaveBeenCalled();
    expect(billing.settleCreditReservation).not.toHaveBeenCalled();
    expect(billing.releaseCreditReservation).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
    expect(media.withTempDir).not.toHaveBeenCalled();
    expect(prismaMock.queueEvent.create).not.toHaveBeenCalled();
  });

  it('exits duplicate delivery when the atomic claim loses', async () => {
    authorizeAndClaimQueuedJob.mockResolvedValueOnce(false);
    await state.processors[queue]!({ data: { jobId: 'job-1', authorization } });
    expect(prismaMock.job.update).not.toHaveBeenCalled();
    expect(billing.reserveCredits).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
    expect(media.withTempDir).not.toHaveBeenCalled();
  });
});
