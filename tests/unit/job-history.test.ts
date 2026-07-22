import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  job: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
  },
}));

const accessibleWorkspaceIds = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({ accessibleWorkspaceIds }));

describe('customer job history', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessibleWorkspaceIds.mockResolvedValue(['workspace-1']);
  });

  it('lists jobs from owned projects and readable workspaces', async () => {
    prisma.job.findMany.mockResolvedValueOnce([
      {
        id: 'job-1',
        status: 'SUCCEEDED',
        costCredits: 8,
        createdAt: new Date('2026-07-14T10:00:00.000Z'),
        project: { name: 'Summer campaign' },
      },
    ]);

    const { getJobsForUser } = await import('../../applications/web/src/lib/route-data');
    const rows = await getJobsForUser('user-1');

    expect(prisma.job.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        project: {
          OR: [
            { ownerId: 'user-1' },
            { workspaceId: { in: ['workspace-1'] } },
          ],
        },
      },
    }));
    expect(rows).toEqual([
      expect.objectContaining({
        id: 'job-1',
        status: 'SUCCEEDED',
        projectName: 'Summer campaign',
      }),
    ]);
  });

  it('returns only an authorized job detail and maps its prompt', async () => {
    prisma.job.findFirst.mockResolvedValueOnce({
      id: 'job-1',
      projectId: 'project-1',
      type: 'GENERATION',
      status: 'FAILED',
      modelId: 'mock-video-model',
      input: { prompt: 'Reveal the product in a clean studio.' },
      output: null,
      error: 'insufficient credits',
      costCredits: 20,
      attempts: 1,
      assetId: null,
      createdAt: new Date('2026-07-14T10:00:00.000Z'),
      startedAt: new Date('2026-07-14T10:00:01.000Z'),
      finishedAt: new Date('2026-07-14T10:00:02.000Z'),
      project: { name: 'Summer campaign' },
    });

    const { getJobForUser } = await import('../../applications/web/src/lib/route-data');
    const job = await getJobForUser('user-1', 'job-1');

    expect(prisma.job.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        id: 'job-1',
        project: {
          OR: [
            { ownerId: 'user-1' },
            { workspaceId: { in: ['workspace-1'] } },
          ],
        },
      },
    }));
    expect(job).toEqual(expect.objectContaining({
      id: 'job-1',
      projectName: 'Summer campaign',
      prompt: 'Reveal the product in a clean studio.',
      error: 'insufficient credits',
    }));
  });

  it('returns null when the scoped job query cannot find the job', async () => {
    prisma.job.findFirst.mockResolvedValueOnce(null);

    const { getJobForUser } = await import('../../applications/web/src/lib/route-data');

    await expect(getJobForUser('user-1', 'missing')).resolves.toBeNull();
  });
});
