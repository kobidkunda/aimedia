import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const readFile = vi.hoisted(() => vi.fn());
const access = vi.hoisted(() => vi.fn());
const removeVideoWatermarkFromFile = vi.hoisted(() => vi.fn());

vi.mock('node:fs/promises', () => ({ access, readFile }));
vi.mock('@pilio/gemini-watermark-remover/video', () => ({ removeVideoWatermarkFromFile }));

/**
 * The adapter must keep the upstream public SDK surface as the seam so the
 * worker doesn't import any @pilio/* internals. These tests pin the contract
 * against 1.0.31, including the server safety preset and the 192px right/bottom
 * anchor / 2816x1536 Gemini output family the engine advertises today.
 */
describe('removeVideoWatermark conformance to @pilio/gemini-watermark-remover@1.0.31', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    access.mockResolvedValue(undefined);
    readFile.mockResolvedValue(Buffer.from('written-output'));
    removeVideoWatermarkFromFile.mockResolvedValue({
      buffer: Buffer.from('processed-video'),
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/webm',
      meta: {
        status: 'completed',
        applied: true,
        position: { x: 2624, y: 1344, width: 96, height: 96 },
        actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
        actualControls: {
          alphaProfile: 'adaptive',
          watermarkAnchor: 'right-bottom-192',
          canvasProfile: { width: 2816, height: 1536, family: 'gemini-veo3-1280p' },
        },
        durationMs: 10_005,
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('forwards supplied input/output paths, mime type, timeout, and bitrate to the upstream public SDK', async () => {
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await removeVideoWatermark({
      inputPath: '/var/tmp/source.mp4',
      outputPath: '/var/tmp/cleaned.mp4',
      mimeType: 'video/mp4',
      timeoutMs: 90_000,
      videoBitrate: 6_000_000,
    });

    expect(removeVideoWatermarkFromFile).toHaveBeenCalledWith('/var/tmp/source.mp4', {
      outputPath: '/var/tmp/cleaned.mp4',
      mimeType: 'video/mp4',
      timeoutMs: 90_000,
      videoBitrate: 6_000_000,
      denoiseBackend: 'allenk-fdncnn-browser-spike',
      allowLowConfidence: false,
      adaptiveAlpha: true,
    });
  });

  it('passes the server safety preset without bitrate when the caller did not specify one', async () => {
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await removeVideoWatermark({
      inputPath: '/tmp/source.webm',
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/webm',
      timeoutMs: 60_000,
    });

    const [, options] = removeVideoWatermarkFromFile.mock.calls[0];
    expect(options).not.toHaveProperty('videoBitrate');
    expect(options).toMatchObject({
      denoiseBackend: 'allenk-fdncnn-browser-spike',
      allowLowConfidence: false,
      adaptiveAlpha: true,
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/webm',
      timeoutMs: 60_000,
    });
  });

  it('maps the upstream 1.0.31 video metadata into the adapter contract, including the actual denoise backend and cleanup controls', async () => {
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    const result = await removeVideoWatermark({
      inputPath: '/tmp/source.mp4',
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
      videoBitrate: 4_000_000,
    });

    expect(result).toMatchObject({
      output: Buffer.from('processed-video'),
      outputMimeType: 'video/webm',
      metadata: {
        applied: true,
        watermarkPosition: { x: 2624, y: 1344, width: 96, height: 96 },
        actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
        actualControls: {
          alphaProfile: 'adaptive',
          watermarkAnchor: 'right-bottom-192',
          canvasProfile: { width: 2816, height: 1536, family: 'gemini-veo3-1280p' },
        },
        durationMs: 10_005,
      },
    });
    // The raw metadata stays around so the worker can audit-queue it.
    expect(result.rawMetadata).toMatchObject({
      actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
      actualControls: { watermarkAnchor: 'right-bottom-192' },
    });
  });

  it('returns the in-memory buffer when the upstream SDK provides one and never falls back to disk read', async () => {
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await removeVideoWatermark({
      inputPath: '/tmp/source.mp4',
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
    });

    expect(readFile).not.toHaveBeenCalled();
  });

  it('fails closed (VIDEO_PROCESSING_FAILED) when the upstream export is empty', async () => {
    removeVideoWatermarkFromFile.mockResolvedValueOnce({
      buffer: Buffer.alloc(0),
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/webm',
      meta: { status: 'completed', applied: true },
    });
    readFile.mockResolvedValueOnce(Buffer.alloc(0));
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await expect(removeVideoWatermark({
      inputPath: '/tmp/source.mp4',
      outputPath: '/tmp/empty.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
    })).rejects.toMatchObject({ code: 'VIDEO_PROCESSING_FAILED' });
  });

  it('fails closed (WATERMARK_NOT_DETECTED) when the upstream export does not attest to removal', async () => {
    removeVideoWatermarkFromFile.mockResolvedValueOnce({
      buffer: Buffer.from('unapplied'),
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/webm',
      meta: { status: 'skipped', applied: false, skipReason: 'no-supported-watermark' },
    });
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await expect(removeVideoWatermark({
      inputPath: '/tmp/source.mp4',
      outputPath: '/tmp/unapplied.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
    })).rejects.toMatchObject({ code: 'WATERMARK_NOT_DETECTED' });
  });

  it('refuses to process when the input file is not accessible', async () => {
    access.mockRejectedValueOnce(Object.assign(new Error('ENOENT'), { code: 'ENOENT' }));
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await expect(removeVideoWatermark({
      inputPath: '/tmp/missing.mp4',
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
    })).rejects.toThrow(/ENOENT/);
  });
});
