import { beforeEach, describe, expect, it, vi } from 'vitest';

const readFile = vi.hoisted(() => vi.fn());
const access = vi.hoisted(() => vi.fn());
const removeVideoWatermarkFromFile = vi.hoisted(() => vi.fn());

vi.mock('node:fs/promises', () => ({ access, readFile }));
vi.mock('@pilio/gemini-watermark-remover/video', () => ({ removeVideoWatermarkFromFile }));

describe('removeVideoWatermark', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    access.mockResolvedValue(undefined);
    readFile.mockResolvedValue(Buffer.from('written-output'));
    removeVideoWatermarkFromFile.mockResolvedValue({
      buffer: Buffer.from('processed-video'),
      mimeType: 'video/webm',
      meta: {
        status: 'completed',
        applied: true,
        position: { x: 2624, y: 1344, width: 96, height: 96 },
        actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
        actualControls: { alphaProfile: 'adaptive', watermarkAnchor: 'right-bottom-192' },
        durationMs: 10_005,
      },
    });
  });

  it('uses the upstream public video API with the server safety preset and preserves cleanup telemetry', async () => {
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    const result = await removeVideoWatermark({
      inputPath: '/tmp/source.mp4',
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
      videoBitrate: 4_000_000,
    });

    expect(removeVideoWatermarkFromFile).toHaveBeenCalledWith('/tmp/source.mp4', {
      outputPath: '/tmp/cleaned.webm',
      mimeType: 'video/mp4',
      timeoutMs: 120_000,
      videoBitrate: 4_000_000,
      denoiseBackend: 'allenk-fdncnn-browser-spike',
      allowLowConfidence: false,
      adaptiveAlpha: true,
    });
    expect(result).toMatchObject({
      output: Buffer.from('processed-video'),
      outputMimeType: 'video/webm',
      metadata: {
        applied: true,
        actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
        actualControls: { alphaProfile: 'adaptive', watermarkAnchor: 'right-bottom-192' },
        durationMs: 10_005,
      },
      rawMetadata: { actualControls: { alphaProfile: 'adaptive', watermarkAnchor: 'right-bottom-192' } },
    });
  });

  it('fails closed when the upstream export is empty', async () => {
    removeVideoWatermarkFromFile.mockResolvedValueOnce({ buffer: Buffer.alloc(0), mimeType: 'video/webm', meta: { status: 'completed', applied: true } });
    readFile.mockResolvedValueOnce(Buffer.alloc(0));
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await expect(removeVideoWatermark({
      inputPath: '/tmp/source.mp4', outputPath: '/tmp/empty.webm', mimeType: 'video/mp4', timeoutMs: 120_000,
    })).rejects.toMatchObject({ code: 'VIDEO_PROCESSING_FAILED' });
  });

  it('fails closed when the upstream export does not attest to removal', async () => {
    removeVideoWatermarkFromFile.mockResolvedValueOnce({ buffer: Buffer.from('unapplied'), mimeType: 'video/webm', meta: { status: 'skipped', applied: false } });
    const { removeVideoWatermark } = await import('../src/video-remover.js');

    await expect(removeVideoWatermark({
      inputPath: '/tmp/source.mp4', outputPath: '/tmp/unapplied.webm', mimeType: 'video/mp4', timeoutMs: 120_000,
    })).rejects.toMatchObject({ code: 'WATERMARK_NOT_DETECTED' });
  });
});
