import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  job: {
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  moderationCase: {
    updateMany: vi.fn(),
  },
  auditLog: {
    create: vi.fn(),
  },
}));

const ingestJobOutputs = vi.hoisted(() => vi.fn());
const resolveAdminUser = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/ai-gateway', () => ({ ingestJobOutputs }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  resolveAdminUser,
}));

const admin = { id: 'admin-1', email: 'admin@iss.test', name: 'Admin', role: 'ADMIN' };

async function postResolve(body: Record<string, unknown>) {
  const { POST } = await import('../../applications/web/src/app/api/admin/routing/human/resolve/route');
  return POST(new Request('http://localhost/api/admin/routing/human/resolve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }));
}

describe('admin human-routing resolve endpoint', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveAdminUser.mockResolvedValue(admin);
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-1',
      costCredits: 20,
      routingStatus: 'AWAITING_HUMAN',
      input: { capability: 'text_to_image' },
      project: { ownerId: 'user-1', workspaceId: null },
    });
    prisma.job.update.mockResolvedValue({});
    prisma.moderationCase.updateMany.mockResolvedValue({ count: 1 });
    prisma.auditLog.create.mockResolvedValue({});
    ingestJobOutputs.mockResolvedValue({ assetIds: ['asset-1'], settled: true });
  });

  it('rejects non-human-routed jobs', async () => {
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-1',
      costCredits: 20,
      routingStatus: null,
      input: { capability: 'text_to_image' },
      project: { ownerId: 'user-1', workspaceId: null },
    });
    const res = await postResolve({ jobId: 'job-1', outputUrls: ['https://cdn.example.com/a.png'] });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/not in a human-routable/i);
  });

  it('requires at least one output URL', async () => {
    const res = await postResolve({ jobId: 'job-1', outputUrls: [] });
    expect(res.status).toBe(400);
  });

  it('completes the job, ingests assets, settles credit reservation, and closes the case', async () => {
    const res = await postResolve({
      jobId: 'job-1',
      outputUrls: ['https://cdn.example.com/a.png', 'https://cdn.example.com/b.png'],
      notes: 'Approved after manual QA',
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.assetIds).toEqual(['asset-1']);

    expect(prisma.job.update).toHaveBeenCalledWith({
      where: { id: 'job-1' },
      data: { routingStatus: 'HUMAN_COMPLETED', humanNotes: 'Approved after manual QA' },
    });
    expect(ingestJobOutputs).toHaveBeenCalledWith(expect.objectContaining({
      jobId: 'job-1',
      userId: 'user-1',
      outputUrls: ['https://cdn.example.com/a.png', 'https://cdn.example.com/b.png'],
      costCredits: 20,
      reservationRef: 'reservation:job-1',
    }));
    expect(prisma.moderationCase.updateMany).toHaveBeenCalledWith({
      where: { entityType: 'job', entityId: 'job-1', status: 'PENDING' },
      data: expect.objectContaining({ status: 'APPROVED', reviewedById: 'admin-1' }),
    });
  });
});
