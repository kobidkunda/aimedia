import { describe, expect, it } from 'vitest';

import { runCancellableVideoEngine } from '../../applications/worker-media/src/processors/video-engine-process';

describe('cancellable video watermark engine', () => {
  it('runs the engine in the child process and forwards engine errors', async () => {
    await expect(runCancellableVideoEngine({
      inputPath: '/tmp/missing-watermark-video.mp4',
      outputPath: '/tmp/missing-watermark-video-output.mp4',
      mimeType: 'video/mp4',
      timeoutMs: 10_000,
      isCancelled: async () => false,
    })).rejects.toThrow();
  });

  it('terminates its child process when cancellation is requested during processing', async () => {
    let checks = 0;

    await expect(runCancellableVideoEngine({
      inputPath: '/tmp/not-used-before-cancellation.mp4',
      outputPath: '/tmp/not-used-before-cancellation-output.mp4',
      mimeType: 'video/mp4',
      timeoutMs: 10_000,
      isCancelled: async () => ++checks >= 1,
    })).rejects.toMatchObject({ name: 'CancellationError', code: 'cancelled' });

    expect(checks).toBeGreaterThanOrEqual(1);
  });
});
