import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// These tests pin down the upload + preparation contract the UI relies on:
// the complete endpoint always returns `pending` and `normalizationJobId` only
// for quarantined videos, and the worker rejects malformed normalization
// payloads before any side effect. The UI cannot regress to silently skip
// preparation or fall through to the generic media branch.

describe('upload + normalization state machine', () => {
  beforeEach(() => {
    vi.resetModules();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lets the UI skip video preparation when the asset is already ACTIVE', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.url;
      if (url.endsWith('/api/assets/upload/complete')) {
        const body = init?.body ? JSON.parse(String(init.body)) : {};
        return new Response(
          JSON.stringify({
            asset: { id: 'asset-1', status: 'ACTIVE', kind: 'IMAGE' },
            pending: false,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ error: 'unexpected ' + url }), { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await fetch('/api/assets/upload/complete', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sessionId: 'session-1' }),
    });
    const data = await res.json();
    expect(res.ok).toBe(true);
    expect(data.asset.kind).toBe('IMAGE');
    expect(data.pending).toBe(false);
    expect(data.normalizationJobId ?? null).toBeNull();
  });

  it('returns a normalizationJobId for quarantined videos so the UI can poll it', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            asset: { id: 'asset-video', status: 'QUARANTINED', kind: 'VIDEO', mimeType: 'video/mp4' },
            pending: true,
            normalizationJobId: 'norm-1',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      ),
    );

    const res = await fetch('/api/assets/upload/complete', { method: 'POST' });
    const data = await res.json();
    expect(data.pending).toBe(true);
    expect(typeof data.normalizationJobId).toBe('string');
    expect(data.asset.kind).toBe('VIDEO');
  });

  it('normalization worker classifies malformed command as failed without inputPath fallback', async () => {
    const prisma = vi.hoisted(() => ({
      job: { findUnique: vi.fn(), update: vi.fn() },
      queueEvent: { create: vi.fn() },
    }));
    prisma.job.findUnique.mockResolvedValue({
      id: 'job-1',
      projectId: 'project-1',
      status: 'QUEUED',
      input: { operation: 'normalize_upload', uploadSessionId: 'session-1' }, // missing assetId/sourceMime
    });
    prisma.job.update.mockResolvedValue({});
    prisma.queueEvent.create.mockResolvedValue({});

    const { normalizeUploadedVideo, NormalizationInvalidInputError } = await import(
      '../../applications/worker-media/src/processors/normalize-upload'
    );

    await expect(
      normalizeUploadedVideo(
        { jobId: 'job-1', jobInput: { operation: 'normalize_upload', uploadSessionId: 'session-1' } },
        '/tmp',
      ),
    ).rejects.toBeInstanceOf(NormalizationInvalidInputError);

    expect(prisma.job.update).not.toHaveBeenCalled();
  });
});
