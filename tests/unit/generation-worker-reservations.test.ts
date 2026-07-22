import { beforeEach, describe, expect, it, vi } from 'vitest';

const processorState = vi.hoisted(() => ({
  processor: null as null | ((job: {
    id: string;
    data: { jobId: string; authorization: unknown };
  }) => Promise<void>),
}));

const prisma = vi.hoisted(() => ({
  job: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  queueEvent: { create: vi.fn() },
}));

const reserveCredits = vi.hoisted(() => vi.fn());
const releaseCreditReservation = vi.hoisted(() => vi.fn());
const planGeneration = vi.hoisted(() => vi.fn());
const ingestJobOutputs = vi.hoisted(() => vi.fn());
const applyProviderOutcome = vi.hoisted(() => vi.fn());
const authorizeAndClaimQueuedJob = vi.hoisted(() => vi.fn());
const logger = vi.hoisted(() => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }));

vi.mock('@iss/config', () => ({ default: () => ({ JOB_CONCURRENCY_GENERATION: 1 }) }));
vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/billing', () => ({ reserveCredits, releaseCreditReservation }));
vi.mock('@iss/ai-gateway', () => ({
  planGeneration,
  ingestJobOutputs,
  applyProviderOutcome,
}));
vi.mock('@iss/auth', () => ({ authorizeAndClaimQueuedJob }));
vi.mock('@iss/observability', () => ({ default: logger }));
vi.mock('@iss/queue', () => ({
  QueueName: { generation: 'generation' },
  makeWorker: vi.fn((_name, processor) => {
    processorState.processor = processor;
    return {};
  }),
}));

describe('generation worker credit reservation cleanup', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    processorState.processor = null;
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-1',
      projectId: 'project-1',
      status: 'QUEUED',
      costCredits: 20,
      input: { prompt: 'Create a product video', capability: 'text_to_video' },
      project: { ownerId: 'user-1', workspaceId: null },
    });
    prisma.job.update.mockResolvedValue({});
    prisma.queueEvent.create.mockResolvedValue({});
    authorizeAndClaimQueuedJob.mockResolvedValue(true);
    releaseCreditReservation.mockResolvedValue({ id: 'reservation-1', status: 'RELEASED', amount: 20 });
    planGeneration.mockResolvedValue({
      routed: {
        providerId: 'provider-1',
        modelName: 'mock-video-model',
        creditCost: 20,
        adapter: { generate: vi.fn() },
      },
      estimatedCredits: 20,
    });
    vi.resetModules();
    await import('../../applications/worker-generation/src/index');
  });

  it('does not release a reservation when reserving credits fails', async () => {
    reserveCredits.mockRejectedValueOnce(Object.assign(new Error('insufficient credits'), {
      code: 'INSUFFICIENT_CREDITS',
    }));

    await expect(processorState.processor!({
      id: 'queue-1',
      data: { jobId: 'job-1', authorization: {} },
    })).rejects.toThrow('insufficient credits');

    expect(releaseCreditReservation).not.toHaveBeenCalled();
    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data: expect.objectContaining({
        status: 'FAILED',
        error: 'insufficient credits',
        finishedAt: expect.any(Date),
      }),
    });
  });

  it('releases an existing reservation when generation fails later', async () => {
    reserveCredits.mockResolvedValueOnce({ id: 'reservation-1', status: 'PENDING', amount: 20 });
    planGeneration.mockResolvedValueOnce({
      routed: {
        providerId: 'provider-1',
        modelName: 'mock-video-model',
        creditCost: 20,
        adapter: { generate: vi.fn().mockRejectedValue(new Error('provider timeout')) },
      },
      estimatedCredits: 20,
    });

    await expect(processorState.processor!({
      id: 'queue-1',
      data: { jobId: 'job-1', authorization: {} },
    })).rejects.toThrow('provider timeout');

    expect(releaseCreditReservation).toHaveBeenCalledWith(
      'user-1',
      20,
      'reservation:job-1',
    );
  });
});

describe('generation worker campaign human-routing modes', () => {
  const baseJob = {
    id: 'job-1',
    projectId: 'project-1',
    status: 'QUEUED',
    costCredits: 20,
    input: { prompt: 'Create a product video', capability: 'text_to_video' },
    project: { ownerId: 'user-1', workspaceId: null },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    processorState.processor = null;
    prisma.job.findUnique.mockResolvedValue({ ...baseJob });
    prisma.job.update.mockResolvedValue({});
    prisma.queueEvent.create.mockResolvedValue({});
    prisma.moderationCase = prisma.moderationCase || {
      create: vi.fn().mockResolvedValue({ id: 'case-1' }),
    };
    authorizeAndClaimQueuedJob.mockResolvedValue(true);
    reserveCredits.mockResolvedValue({ id: 'reservation-1', status: 'PENDING', amount: 20 });
    releaseCreditReservation.mockResolvedValue({ id: 'reservation-1', status: 'RELEASED', amount: 20 });
    planGeneration.mockResolvedValue({
      routed: {
        providerId: 'provider-1',
        modelName: 'mock-video-model',
        creditCost: 20,
        adapter: { generate: vi.fn().mockResolvedValue({ outputUrls: ['https://cdn.example.com/out.mp4'], provider: 'provider-1' }) },
      },
      estimatedCredits: 20,
    });
    applyProviderOutcome.mockResolvedValue(undefined);
    vi.resetModules();
    await import('../../applications/worker-generation/src/index');
  });

  it('HUMAN_ONLY routes to the queue and holds the reservation', async () => {
    prisma.job.findUnique.mockResolvedValue({ ...baseJob, routingMode: 'HUMAN_ONLY' });

    await processorState.processor!({ id: 'queue-1', data: { jobId: 'job-1', authorization: {} } });

    expect(reserveCredits).toHaveBeenCalledWith('user-1', 20, 'reservation:job-1', expect.any(Object));
    expect(prisma.moderationCase.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ kind: 'campaign_routing', entityId: 'job-1' }) }),
    );
    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data: { routingStatus: 'AWAITING_HUMAN', status: 'RUNNING' },
    });
    // Reservation is held, never released during human intervention.
    expect(releaseCreditReservation).not.toHaveBeenCalled();
  });

  it('AI_FALLBACK_TO_HUMAN catches a provider failure and routes to the queue', async () => {
    prisma.job.findUnique.mockResolvedValue({ ...baseJob, routingMode: 'AI_FALLBACK_TO_HUMAN' });
    planGeneration.mockResolvedValueOnce({
      routed: {
        providerId: 'provider-1',
        modelName: 'mock-video-model',
        creditCost: 20,
        adapter: { generate: vi.fn().mockRejectedValue(new Error('model 503')) },
      },
      estimatedCredits: 20,
    });

    await processorState.processor!({ id: 'queue-1', data: { jobId: 'job-1', authorization: {} } });

    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data: expect.objectContaining({ routingStatus: 'AWAITING_HUMAN', status: 'RUNNING' }),
    });
    expect(releaseCreditReservation).not.toHaveBeenCalled();
  });

  it('AI_WITH_HUMAN_REVIEW parks the job in review after AI succeeds', async () => {
    prisma.job.findUnique.mockResolvedValue({ ...baseJob, routingMode: 'AI_WITH_HUMAN_REVIEW' });

    await processorState.processor!({ id: 'queue-1', data: { jobId: 'job-1', authorization: {} } });

    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data: expect.objectContaining({ routingStatus: 'PENDING_HUMAN_REVIEW', status: 'RUNNING' }),
    });
    // AI output is stored but credits remain reserved until an operator settles.
    expect(releaseCreditReservation).not.toHaveBeenCalled();
  });
});
