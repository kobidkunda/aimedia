import { describe, expect, it } from 'vitest';

import {
  assertPreservedVideoProperties,
  videoBitrateForSource,
  videoOutputForSource,
  type MediaProbe,
} from '../../packages/media/src/index.js';

function probe(overrides: Partial<MediaProbe> = {}): MediaProbe {
  return {
    format: {},
    streams: [],
    durationMs: 1_000,
    width: 1920,
    height: 1080,
    codec: 'h264',
    hasAudio: true,
    formatName: 'mov,mp4,m4a,3gp,3g2,mj2',
    videoCodec: 'h264',
    videoProfile: 'High',
    pixelFormat: 'yuv420p',
    audioCodec: 'aac',
    frameRate: { numerator: 24_000, denominator: 1_001 },
    bitRate: 8_000_000,
    ...overrides,
  };
}

describe('watermark video output preservation', () => {
  it('keeps an MP4 source in an MP4 output container', () => {
    expect(videoOutputForSource('video/mp4')).toEqual({
      contentType: 'video/mp4',
      extension: 'mp4',
    });
  });

  it('rejects a cleaned video when its resolution changes', () => {
    expect(() => assertPreservedVideoProperties(
      probe(),
      probe({ width: 1280, height: 720 }),
    )).toThrow(/resolution/i);
  });

  it('rejects a cleaned video when its frame rate changes', () => {
    expect(() => assertPreservedVideoProperties(
      probe(),
      probe({ frameRate: { numerator: 30, denominator: 1 } }),
    )).toThrow(/frame rate/i);
  });

  it('accepts a cleaned MP4 with matching dimensions and frame rate', () => {
    expect(() => assertPreservedVideoProperties(probe(), probe())).not.toThrow();
  });

  it('uses the source bitrate when the engine supports a bitrate control', () => {
    expect(videoBitrateForSource(probe())).toBe(8_000_000);
  });
});
