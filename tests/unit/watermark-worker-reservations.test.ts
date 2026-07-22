import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const prisma = vi.hoisted(() => ({
  asset: { findUnique: vi.fn() },
  job: { update: vi.fn() },
  queueEvent: { create: vi.fn() },
}));
const reserveCredits = vi.hoisted(() => vi.fn());
const releaseCreditReservation = vi.hoisted(() => vi.fn());
const getObject = vi.hoisted(() => vi.fn());
const engineProcess = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/observability', () => ({ default: { warn: vi.fn() } }));
vi.mock('@iss/storage', () => ({
  getObject,
  headObject: vi.fn(),
  putObject: vi.fn(),
  sha256: vi.fn(),
  bucketForAssetStorageKey: () => 'assets',
}));
vi.mock('@iss/credits', () => ({
  reserveCredits,
  releaseCreditReservation,
  settleCreditReservation: vi.fn(),
}));
vi.mock('@iss/media', async (importOriginal) => {
  return await importOriginal<typeof import('@iss/media')>();
});
vi.mock('@iss/media/watermark/engine-client', () => ({
  WatermarkEngineClient: class { process = engineProcess },
}));
vi.mock('../../applications/worker-media/src/processors/cancellation.js', () => ({
  isJobCancelled: vi.fn().mockResolvedValue(false),
  markCancelled: vi.fn(),
}));
vi.mock('../../applications/worker-media/src/processors/finalize-asset.js', () => ({
  checksumBuffer: vi.fn(),
  finalizeAsset: vi.fn(),
}));
vi.mock('../../applications/worker-media/src/processors/cleanup.js', () => ({
  cleanupTemp: vi.fn(),
  deletePartialOutput: vi.fn(),
  quarantineOutput: vi.fn(),
}));

import { runRemoveVisibleWatermark } from '../../applications/worker-media/src/processors/remove-visible-watermark';

describe('watermark worker credit reservation cleanup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.asset.findUnique.mockResolvedValue({
      projectId: 'project-1', storageKey: 'projects/project-1/assets/source.png', mimeType: 'image/png', checksum: 'source-checksum', deletedAt: null,
    });
    prisma.job.update.mockResolvedValue({});
    prisma.queueEvent.create.mockResolvedValue({});
    reserveCredits.mockResolvedValue({ id: 'reservation-1', status: 'PENDING', amount: 7 });
    releaseCreditReservation.mockResolvedValue({ id: 'reservation-1', status: 'RELEASED', amount: 7 });
    getObject.mockResolvedValue({
      Body: {
        transformToByteArray: vi.fn().mockResolvedValue(
          Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+QO3x7QAAAABJRU5ErkJggg==', 'base64'),
        ),
      },
    });
  });

  it('releases the full reservation after a failure occurring after reservation', async () => {
    engineProcess.mockResolvedValue({ success: false, errorCode: 'engine_crash', errorMessage: 'engine failed' });
    const dir = await mkdtemp(join(tmpdir(), 'watermark-worker-reservation-'));

    try {
      await expect(runRemoveVisibleWatermark({
        jobId: 'job-1', projectId: 'project-1',
        record: {
          input: {
            operation: 'remove_visible_watermark', inputAssetId: 'asset-1', inputKind: 'image', maskMode: 'auto', qualityMode: 'fast', preserveAudio: false,
            attestation: { accepted: true, policyVersion: 'watermark-v1', acceptedAt: new Date().toISOString(), clientIpHash: 'a'.repeat(64) },
          },
          project: { ownerId: 'user-1', workspaceId: null }, createdAt: new Date(),
        },
      } as never, dir)).rejects.toThrow('engine failed');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }

    const reservedAmount = reserveCredits.mock.calls[0]?.[1];
    expect(reservedAmount).toBeGreaterThan(0);
    expect(releaseCreditReservation).toHaveBeenCalledWith('user-1', reservedAmount, 'watermark:job-1');
  });
});
