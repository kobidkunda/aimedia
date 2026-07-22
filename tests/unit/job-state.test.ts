import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  job: { findUnique: vi.fn(), update: vi.fn() },
  creditReservation: { findFirst: vi.fn() },
  queueEvent: { create: vi.fn() },
}));

vi.mock('@iss/db', () => ({ default: prisma }));

describe('applyJobTransition', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.job.findUnique.mockResolvedValue({ id: 'job-1', status: 'CANCELLED' });
    prisma.job.update.mockResolvedValue({ id: 'job-1', status: 'QUEUED' });
    prisma.queueEvent.create.mockResolvedValue({});
  });

  it('clears both lifecycle timestamps when retrying a cancelled job', async () => {
    const { applyJobTransition } = await import('../../packages/auth/src/job-state');

    await applyJobTransition('job-1', 'retry', { actorId: 'admin-1', reason: 'operator retry' });

    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data: expect.objectContaining({
        status: 'QUEUED',
        startedAt: null,
        finishedAt: null,
        error: null,
      }),
    });
  });
});
