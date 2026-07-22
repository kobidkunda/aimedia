import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  job: { findUnique: vi.fn(), create: vi.fn() },
  queueOutbox: { create: vi.fn(), update: vi.fn() },
  auditLog: { create: vi.fn() },
  $transaction: vi.fn((fn: (tx: unknown) => unknown) => fn(prisma)),
}));
const enqueue = vi.hoisted(() => vi.fn());
const resolveApiUser = vi.hoisted(() => vi.fn());
const authorizeProjectAccess = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/auth', () => ({ signQueueAuthorizationContext: vi.fn(() => ({ context: {}, signature: 'signed' })) }));
vi.mock('@iss/queue', () => ({ QueueName: { generation: 'generation' }, enqueue }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((_error: unknown, message: string) => new Response(JSON.stringify({ error: message }), { status: 500 })),
  authorizeProjectAccess,
  resolveApiUser,
}));

async function retry() {
  const { POST } = await import('../../applications/web/src/app/api/jobs/[jobId]/retry/route');
  return POST(new Request('http://localhost/api/jobs/failed-job/retry', { method: 'POST' }), {
    params: Promise.resolve({ jobId: 'failed-job' }),
  });
}

describe('POST /api/jobs/:jobId/retry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'user-1', role: 'USER' });
    authorizeProjectAccess.mockResolvedValue({});
    prisma.job.findUnique.mockResolvedValue({
      id: 'failed-job',
      projectId: 'project-1',
      type: 'GENERATION',
      status: 'FAILED',
      modelId: 'gpt-4o-mini',
      input: { prompt: 'retry me', capability: 'text_generation' },
      project: { workspaceId: null },
    });
    prisma.job.create.mockResolvedValue({ id: 'retry-job', status: 'QUEUED' });
    prisma.queueOutbox.create.mockResolvedValue({ id: 'outbox-1' });
    prisma.auditLog.create.mockResolvedValue({});
    prisma.queueOutbox.update.mockResolvedValue({});
    enqueue.mockResolvedValue({});
  });

  it('acknowledges a successful retry publication in its durable outbox', async () => {
    const response = await retry();

    expect(response.status).toBe(201);
    expect(prisma.queueOutbox.update).toHaveBeenCalledWith({
      where: { id: 'outbox-1' },
      data: expect.objectContaining({ status: 'PUBLISHED', lastError: null }),
    });
  });

  it('keeps the outbox recoverable when retry publication fails', async () => {
    enqueue.mockRejectedValueOnce(new Error('Redis offline'));

    const response = await retry();

    expect(response.status).toBe(201);
    expect(prisma.queueOutbox.update).toHaveBeenCalledWith({
      where: { id: 'outbox-1' },
      data: expect.objectContaining({
        status: 'PENDING',
        attempts: { increment: 1 },
        lastError: 'Redis offline',
      }),
    });
  });
});
