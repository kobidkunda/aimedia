import { beforeEach, describe, expect, it, vi } from 'vitest';

const promoteObject = vi.hoisted(() => vi.fn());
const prisma = vi.hoisted(() => ({
  $transaction: vi.fn(),
}));

vi.mock('@iss/storage', () => ({
  bucketFor: () => 'iss-generated',
  promoteObject,
  sha256: vi.fn(),
  storageKey: (prefix: string, id: string, extension: string) => `${prefix}/${id}.${extension}`,
}));
vi.mock('@iss/db', () => ({ default: prisma }));

import { finalizeAsset, finalOutputKey } from '../../applications/worker-media/src/processors/finalize-asset';

describe('watermark output finalization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps the requested output extension when creating the durable key', () => {
    expect(finalOutputKey('project-1', 'job-1', 'webp')).toBe('projects/project-1/generated/job-1.webp');
  });

  it('promotes the temporary output through the logical generated bucket', async () => {
    const assetVersionCreate = vi.fn();
    prisma.$transaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      asset: { create: vi.fn().mockResolvedValue({ id: 'asset-1' }) },
      assetVersion: { create: assetVersionCreate },
      job: {
        findUnique: vi.fn().mockResolvedValue({ input: { inputAssetId: 'source-1' } }),
        update: vi.fn(),
      },
      mediaTransform: { create: vi.fn() },
    }));
    promoteObject.mockResolvedValue({ bucket: 'iss-generated', key: 'projects/project-1/generated/job-1.png' });

    await finalizeAsset({
      jobId: 'job-1', projectId: 'project-1', kind: 'image', temporaryKey: 'projects/project-1/generated/job-1.partial.png',
      contentType: 'image/png', extension: 'png', bytes: 12, checksum: 'checksum', profileId: 'gemini-visible-v1',
      profileVersion: 'watermark-v1', detectorConfidence: 0, metrics: {}, parameters: {}, attestation: {},
    });

    expect(promoteObject).toHaveBeenCalledWith(
      'generated',
      'projects/project-1/generated/job-1.partial.png',
      'generated',
      'projects/project-1/generated/job-1.png',
    );
    expect(assetVersionCreate).toHaveBeenCalledWith({
      data: {
        assetId: 'asset-1',
        storageKey: 'projects/project-1/generated/job-1.png',
        version: 1,
        bytes: 12,
        mimeType: 'image/png',
      },
    });
  });
});
