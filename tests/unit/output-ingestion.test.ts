import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  asset: { findFirst: vi.fn(), create: vi.fn() },
  assetVersion: { create: vi.fn() },
  job: { findUnique: vi.fn(), update: vi.fn() },
  $transaction: vi.fn(async (callback: (tx: typeof prisma) => Promise<unknown>) => callback(prisma)),
}));
const putObject = vi.hoisted(() => vi.fn());
const readFile = vi.hoisted(() => vi.fn());
const settleCreditReservation = vi.hoisted(() => vi.fn());

const media = vi.hoisted(() => ({
  imageMetadata: vi.fn(),
  generateThumbnail: vi.fn(),
  generatePoster: vi.fn(),
  probeMedia: vi.fn(),
}));

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/storage', () => ({
  putObject,
  deleteObject: vi.fn(),
  sha256: vi.fn(() => 'same-bytes-checksum'),
}));
vi.mock('node:fs/promises', async (importOriginal) => ({
  ...(await importOriginal<typeof import('node:fs/promises')>()),
  readFile,
}));
vi.mock('@iss/media', () => media);
vi.mock('@iss/billing', () => ({ settleCreditReservation }));
vi.mock('@iss/observability', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

describe('output ingestion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.job.findUnique.mockResolvedValue({ status: 'RUNNING', assetId: null });
    prisma.asset.findFirst.mockResolvedValue(null);
    prisma.asset.create.mockResolvedValue({ id: 'generated-asset-1' });
    prisma.assetVersion.create.mockResolvedValue({});
    prisma.job.update.mockResolvedValue({});
    putObject.mockResolvedValue({});
    media.probeMedia.mockResolvedValue({ width: 720, height: 1280, durationMs: 10_005 });
    media.generatePoster.mockResolvedValue('/tmp/poster.jpg');
    readFile.mockResolvedValue(Buffer.from('poster-png'));
  });

  it('does not reuse a source asset with identical bytes for another generation job', async () => {
    const { ingestJobOutputs } = await import('../../packages/ai-gateway/src/ingest');
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => new Response('same provider text', { status: 200 })) as typeof fetch;

    try {
      const result = await ingestJobOutputs({
        jobId: 'job-2', userId: 'user-1', projectId: 'project-1', workspaceId: null,
        outputUrls: ['https://provider.test/output.txt'], capability: 'text_generation', costCredits: 1,
        reservationRef: 'reservation:job-2',
      });

      expect(result.assetIds).toEqual(['generated-asset-1']);
      expect(prisma.asset.findFirst).toHaveBeenCalledWith({
        where: expect.objectContaining({
          checksum: 'same-bytes-checksum',
          metadata: { path: ['jobId'], equals: 'job-2' },
        }),
        select: { id: true },
      });
      expect(prisma.asset.create).toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('persists real video metadata and an FFmpeg-generated poster', async () => {
    const { ingestJobOutputs } = await import('../../packages/ai-gateway/src/ingest');
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => new Response(Buffer.from('0000ftypisomvideo'), { status: 200 })) as typeof fetch;

    try {
      await ingestJobOutputs({
        jobId: 'video-job-1', userId: 'user-1', projectId: 'project-1', workspaceId: null,
        outputUrls: ['https://provider.test/output.mp4'], capability: 'text_to_video', costCredits: 1,
        reservationRef: 'reservation:video-job-1',
      });

      expect(media.probeMedia).toHaveBeenCalledOnce();
      expect(media.generatePoster).toHaveBeenCalledOnce();
      expect(media.generateThumbnail).not.toHaveBeenCalled();
      expect(putObject).toHaveBeenCalledWith(
        'thumbnails',
        'thumbnails/project-1/video-job-1-0.jpg',
        Buffer.from('poster-png'),
        'image/jpeg',
      );
      expect(prisma.asset.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ width: 720, height: 1280, durationMs: 10_005 }),
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('does not settle a reservation for a zero-credit output', async () => {
    const { ingestJobOutputs } = await import('../../packages/ai-gateway/src/ingest');

    const result = await ingestJobOutputs({
      jobId: 'free-job-1', userId: 'user-1', projectId: 'project-1', workspaceId: null,
      outputUrls: ['free provider text'], capability: 'text_generation', costCredits: 0,
      reservationRef: 'reservation:free-job-1',
    });

    expect(result.settled).toBe(true);
    expect(settleCreditReservation).not.toHaveBeenCalled();
  });
});
