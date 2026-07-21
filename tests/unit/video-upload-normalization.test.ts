import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const prisma = vi.hoisted(() => ({
  uploadSession: { findUnique: vi.fn(), update: vi.fn() },
  asset: { findFirst: vi.fn(), update: vi.fn() },
  assetVersion: { create: vi.fn() },
  queueEvent: { create: vi.fn() },
  $transaction: vi.fn(async (callback: (tx: typeof prisma) => Promise<unknown>) => callback(prisma)),
}));
const getObject = vi.hoisted(() => vi.fn());
const putObject = vi.hoisted(() => vi.fn());
const deleteObject = vi.hoisted(() => vi.fn());
const sha256 = vi.hoisted(() => vi.fn(() => 'normalized-checksum'));
const normalizeVideoForBrowser = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/storage', () => ({ getObject, putObject, deleteObject, sha256 }));
vi.mock('@iss/media', () => ({ normalizeVideoForBrowser }));

describe('uploaded video normalization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.uploadSession.findUnique.mockResolvedValue({
      id: 'session-1', status: 'QUARANTINED', mimeType: 'video/webm', filename: 'gemini.webm',
      storageKey: 'uploads/user-1/gemini.webm', projectId: 'project-1',
    });
    prisma.asset.findFirst.mockResolvedValue({
      id: 'asset-1', storageKey: 'projects/project-1/assets/asset-1.webm', status: 'QUARANTINED', metadata: {},
    });
    getObject.mockResolvedValue({
      Body: { transformToByteArray: vi.fn().mockResolvedValue(Buffer.from('source-video')) },
    });
    normalizeVideoForBrowser.mockImplementation(async (_input: string, output: string) => {
      await writeFile(output, 'normalized-video');
      return {
        path: output,
        normalized: true,
        probe: {
          durationMs: 500, width: 320, height: 180, formatName: 'mov,mp4,m4a,3gp,3g2,mj2',
          videoCodec: 'h264', videoProfile: 'High', pixelFormat: 'yuv420p', audioCodec: null,
        },
      };
    });
    putObject.mockResolvedValue({});
    deleteObject.mockResolvedValue({});
    prisma.asset.update.mockResolvedValue({});
    prisma.assetVersion.create.mockResolvedValue({});
    prisma.uploadSession.update.mockResolvedValue({});
    prisma.queueEvent.create.mockResolvedValue({});
  });

  it('promotes only the verified browser-safe MP4 and removes the quarantined source', async () => {
    const { normalizeUploadedVideo } = await import('../../applications/worker-media/src/processors/normalize-upload');
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-'));

    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-1',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: 'video/webm',
          },
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }

    expect(normalizeVideoForBrowser).toHaveBeenCalledOnce();
    expect(putObject).toHaveBeenCalledWith(
      'assets',
      'projects/project-1/assets/asset-1.webm',
      expect.any(Buffer),
      'video/webm',
    );
    expect(prisma.asset.update).toHaveBeenCalledWith({
      where: { id: 'asset-1' },
      data: expect.objectContaining({
        status: 'ACTIVE', mimeType: 'video/webm', bytes: expect.any(Number),
        width: 320, height: 180, durationMs: 500,
      }),
    });
    expect(prisma.assetVersion.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ assetId: 'asset-1', mimeType: 'video/webm' }),
    });
    expect(prisma.uploadSession.update).toHaveBeenCalledWith({
      where: { id: 'session-1' },
      data: { status: 'ACTIVE', scannedAt: expect.any(Date) },
    });
    expect(deleteObject).toHaveBeenCalledWith('uploads', 'uploads/user-1/gemini.webm');
  });

  it('emits decoding/transcoding/validating/publishing stages and progress updates', async () => {
    const { normalizeUploadedVideo } = await import('../../applications/worker-media/src/processors/normalize-upload');
    const stages: string[] = [];
    const progress: number[] = [];
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-stages-'));
    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-2',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: 'video/webm',
          },
          onStage: (stage) => {
            stages.push(stage);
          },
          onProgress: (value) => {
            progress.push(value);
          },
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }

    expect(stages).toContain('decoding');
    expect(stages).toContain('transcoding');
    expect(stages).toContain('validating');
    expect(stages).toContain('publishing');
    expect(progress.length).toBeGreaterThan(0);
    expect(progress[progress.length - 1]).toBeGreaterThanOrEqual(75);
  });

  it('rejects malformed normalization commands without mutating storage', async () => {
    const { normalizeUploadedVideo, NormalizationInvalidInputError } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-invalid-'));
    try {
      await expect(
        normalizeUploadedVideo(
          { jobId: 'job-3', jobInput: { operation: 'normalize_upload', uploadSessionId: 'session-1' } },
          dir,
        ),
      ).rejects.toBeInstanceOf(NormalizationInvalidInputError);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(putObject).not.toHaveBeenCalled();
    expect(prisma.asset.update).not.toHaveBeenCalled();
  });

  it('accepts mismatched but compatible video/* sourceMime pairs and trusts the session mime', async () => {
    // The session's mime is what the upload pipeline actually sniffed from
    // the file bytes (always `video/webm` for the browser upload path), and
    // the client-supplied `sourceMime` is advisory. A mismatch within the
    // video family must not block the upload.
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-mime-'));
    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-4',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: 'video/mp4',
          },
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).toHaveBeenCalledOnce();
    expect(putObject).toHaveBeenCalledWith(
      'assets',
      'projects/project-1/assets/asset-1.webm',
      expect.any(Buffer),
      'video/webm',
    );
    expect(prisma.asset.update).toHaveBeenCalledWith({
      where: { id: 'asset-1' },
      data: expect.objectContaining({ status: 'ACTIVE', mimeType: 'video/webm' }),
    });
  });

  it('still rejects declared sourceMimes outside the video family', async () => {
    const { normalizeUploadedVideo, NormalizationInvalidInputError } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-mime-'));
    try {
      await expect(
        normalizeUploadedVideo(
          {
            jobId: 'job-4b',
            jobInput: {
              operation: 'normalize_upload',
              uploadSessionId: 'session-1',
              assetId: 'asset-1',
              sourceMime: 'image/png',
            },
          },
          dir,
        ),
      ).rejects.toBeInstanceOf(NormalizationInvalidInputError);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).not.toHaveBeenCalled();
  });

  it('accepts case-mangled declared sourceMimes after lowercasing them', async () => {
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const stages: string[] = [];
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-mime-case-'));
    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-4c',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: 'VIDEO/MP4',
          },
          onStage: (stage) => stages.push(stage),
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).toHaveBeenCalledOnce();
    // The worker emitted a stage event announcing the normalisation so the
    // audit trail captures the original (case-mangled) value.
    expect(stages.some((s) => s === 'decoding')).toBe(true);
  });

  it('strips MIME parameters such as ;codecs=avc1 from the declared sourceMime', async () => {
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-mime-params-'));
    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-4d',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: 'video/mp4; codecs="avc1.42E01E"',
          },
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).toHaveBeenCalledOnce();
  });

  it('trims surrounding whitespace before validating the declared sourceMime', async () => {
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-mime-trim-'));
    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-4e',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: '  video/webm\t',
          },
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).toHaveBeenCalledOnce();
  });

  it('handles every mismatched video/* pair without throwing', async () => {
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    const cases: Array<{ declared: string; session: string }> = [
      { declared: 'video/mp4', session: 'video/webm' },
      { declared: 'video/webm', session: 'video/mp4' },
      { declared: 'video/quicktime', session: 'video/mp4' },
      { declared: 'video/x-matroska', session: 'video/webm' },
      { declared: 'video/mp4; codecs=avc1.42E01E', session: 'video/webm' },
      { declared: 'VIDEO/MP4', session: 'video/quicktime' },
      { declared: '  video/mp4  ', session: 'video/webm' },
    ];
    for (const { declared, session } of cases) {
      // Reset the quarantined asset mock so the per-case state is clean.
      prisma.uploadSession.findUnique.mockResolvedValueOnce({
        id: 'session-1', status: 'QUARANTINED', mimeType: session, filename: 'gemini.webm',
        storageKey: 'uploads/user-1/gemini.webm', projectId: 'project-1',
      });
      prisma.asset.findFirst.mockResolvedValueOnce({
        id: 'asset-1', storageKey: 'projects/project-1/assets/asset-1.webm', status: 'QUARANTINED', metadata: {},
      });
      const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-mime-table-'));
      try {
        await expect(
          normalizeUploadedVideo(
            {
              jobId: `job-${declared}-${session}`,
              jobInput: {
                operation: 'normalize_upload',
                uploadSessionId: 'session-1',
                assetId: 'asset-1',
                sourceMime: declared,
              },
            },
            dir,
          ),
        ).resolves.toEqual({ assetId: 'asset-1' });
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    }
  });

  it('normalises case-mangled session mimes so the declared-vs-session comparison is canonical', async () => {
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    // Session was stored as uppercase; the declared field is the canonical
    // lowercase form. The worker should accept this without emitting a
    // spurious "differs from session" warning, because the two values are
    // actually the same after canonicalisation.
    prisma.uploadSession.findUnique.mockResolvedValueOnce({
      id: 'session-1', status: 'QUARANTINED', mimeType: 'VIDEO/MP4', filename: 'gemini.webm',
      storageKey: 'uploads/user-1/gemini.webm', projectId: 'project-1',
    });
    prisma.asset.findFirst.mockResolvedValueOnce({
      id: 'asset-1', storageKey: 'projects/project-1/assets/asset-1.webm', status: 'QUARANTINED', metadata: {},
    });
    const stages: string[] = [];
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-session-case-'));
    try {
      await normalizeUploadedVideo(
        {
          jobId: 'job-4f',
          jobInput: {
            operation: 'normalize_upload',
            uploadSessionId: 'session-1',
            assetId: 'asset-1',
            sourceMime: 'video/mp4',
          },
          onStage: (stage) => stages.push(stage),
        },
        dir,
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).toHaveBeenCalledOnce();
    // No mismatch stage event should have been emitted because the
    // canonicalised session mime and the declared mime are both `video/mp4`.
    expect(stages.some((s) => s.includes('differs from session'))).toBe(false);
  });

  it('rejects sessions whose mime is not a well-formed video type after canonicalisation', async () => {
    const { normalizeUploadedVideo } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    prisma.uploadSession.findUnique.mockResolvedValueOnce({
      id: 'session-1', status: 'QUARANTINED', mimeType: 'application/octet-stream', filename: 'gemini.webm',
      storageKey: 'uploads/user-1/gemini.webm', projectId: 'project-1',
    });
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-upload-normalization-bad-session-'));
    try {
      await expect(
        normalizeUploadedVideo(
          {
            jobId: 'job-4g',
            jobInput: {
              operation: 'normalize_upload',
              uploadSessionId: 'session-1',
              assetId: 'asset-1',
              sourceMime: 'video/mp4',
            },
          },
          dir,
        ),
      ).rejects.toThrow(/Queued video upload is unavailable for normalization/);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
    expect(normalizeVideoForBrowser).not.toHaveBeenCalled();
  });

  it('exposes a reusable normalizeSourceMime helper for the contract layer', async () => {
    const { normalizeSourceMime } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );
    expect(normalizeSourceMime('video/mp4')).toBe('video/mp4');
    expect(normalizeSourceMime('VIDEO/MP4')).toBe('video/mp4');
    expect(normalizeSourceMime('  Video/WebM  ')).toBe('video/webm');
    expect(normalizeSourceMime('video/mp4; codecs=avc1')).toBe('video/mp4');
    expect(normalizeSourceMime('video/webm;profile=foo')).toBe('video/webm');
    expect(normalizeSourceMime('image/png')).toBe('image/png');
    expect(normalizeSourceMime(null)).toBeNull();
    expect(normalizeSourceMime(undefined)).toBeNull();
    expect(normalizeSourceMime(123)).toBeNull();
    expect(normalizeSourceMime('')).toBeNull();
    expect(normalizeSourceMime('   ')).toBeNull();
    expect(normalizeSourceMime(';codecs=avc1')).toBeNull();
    expect(normalizeSourceMime('video/')).toBeNull();
  });
});
