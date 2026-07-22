import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  job: { findUnique: vi.fn(), update: vi.fn() },
  creditReservation: { findUnique: vi.fn() },
  moderationCase: { updateMany: vi.fn() },
  queueEvent: { create: vi.fn() },
  auditLog: { create: vi.fn() },
  $transaction: vi.fn((fn: (tx: unknown) => unknown) => fn(prisma)),
}));

const resolveApiUser = vi.hoisted(() => vi.fn());
const authorizeProjectAccess = vi.hoisted(() => vi.fn());
const releaseCreditReservation = vi.hoisted(() => vi.fn());
const applyJobTransition = vi.hoisted(() => vi.fn());
const getQueue = vi.hoisted(() => ({ remove: vi.fn().mockResolvedValue(undefined) }));

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/billing', () => ({ releaseCreditReservation }));
vi.mock('@iss/auth', () => ({ applyJobTransition }));
vi.mock('@iss/queue', () => ({ QueueName: { generation: 'generation' }, getQueue }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((_e: unknown, message: string) => new Response(JSON.stringify({ error: message }), { status: 500 })),
  authorizeProjectAccess,
  resolveApiUser,
}));

async function postCancel(jobId: string, actorId = 'user-1') {
  const { POST } = await import('../../applications/web/src/app/api/jobs/[jobId]/cancel/route');
  return POST(
    new Request(`http://localhost/api/jobs/${jobId}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorId }),
    }),
    { params: Promise.resolve({ jobId }) },
  );
}

describe('job cancel releases held human-routing reservations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'user-1', role: 'USER' });
    authorizeProjectAccess.mockResolvedValue(undefined);
    applyJobTransition.mockResolvedValue({ id: 'job-1', status: 'CANCELLED' });
    releaseCreditReservation.mockResolvedValue({ id: 'res-1', status: 'RELEASED', amount: 20 });
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-1',
      projectId: 'project-1',
      status: 'RUNNING',
      costCredits: 20,
      routingStatus: 'AWAITING_HUMAN',
      project: { ownerId: 'user-1' },
    });
    prisma.job.update.mockResolvedValue({});
    prisma.creditReservation.findUnique.mockResolvedValue(null);
    prisma.moderationCase.updateMany.mockResolvedValue({ count: 1 });
  });

  it('releases the pending reservation when a human-routed job is cancelled', async () => {
    const res = await postCancel('job-1');
    expect(res.status).toBe(200);
    expect(releaseCreditReservation).toHaveBeenCalledWith('user-1', 20, 'reservation:job-1');
    expect(prisma.moderationCase.updateMany).toHaveBeenCalledWith({
      where: { kind: 'campaign_routing', entityType: 'job', entityId: 'job-1', status: 'PENDING' },
      data: expect.objectContaining({ status: 'REJECTED' }),
    });
  });

  it('does not touch reservations for plain AI jobs', async () => {
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-2',
      projectId: 'project-1',
      status: 'RUNNING',
      costCredits: 20,
      routingStatus: null,
      project: { ownerId: 'user-1' },
    });
    const res = await postCancel('job-2');
    expect(res.status).toBe(200);
    expect(releaseCreditReservation).not.toHaveBeenCalled();
  });

  it('releases a watermark reservation for the project owner', async () => {
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-3',
      projectId: 'project-1',
      type: 'MEDIA_PROCESS',
      status: 'RUNNING',
      costCredits: 20,
      routingStatus: null,
      input: { operation: 'remove_visible_watermark', inputKind: 'image' },
      project: { ownerId: 'owner-1' },
    });
    prisma.creditReservation.findUnique.mockResolvedValue({ amount: 7 });
    const res = await postCancel('job-3');

    expect(res.status).toBe(200);
    expect(releaseCreditReservation).toHaveBeenCalledWith('owner-1', 7, 'watermark:job-3');
  });
});
