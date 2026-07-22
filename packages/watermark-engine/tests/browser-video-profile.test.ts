import { describe, expect, it } from 'vitest';

import {
  buildBrowserVideoConversionProfile,
  validateBrowserVideoPreflight,
} from '../src/browser/video.js';
import { detectBrowserCapabilities } from '../src/browser/capability.js';
import { hashBrowserUserAgent, sha256Hex } from '../src/browser/checksum.js';

describe('browser video conversion profile', () => {
  it('uses MP4 AVC without forcing a frame-rate normalization or audio transcode', () => {
    expect(buildBrowserVideoConversionProfile({
      width: 1920,
      height: 1080,
      averageBitrate: 8_000_000,
      hasAudio: true,
      audioCodec: 'aac',
    })).toEqual({
      outputMimeType: 'video/mp4',
      video: {
        codec: 'avc',
        bitrate: 8_000_000,
        forceTranscode: true,
      },
      audio: {
        forceTranscode: false,
      },
    });
  });

  it('rejects an audio codec that cannot be packet-copied into MP4', () => {
    expect(() => validateBrowserVideoPreflight({
      hasVideo: true,
      videoDecodable: true,
      avcEncodable: true,
      hasAudio: true,
      audioCodec: 'opus',
      audioPacketCopySupported: false,
    })).toThrow(/audio.*copied/i);
  });

  it('does not retain a screen-recording implementation in the browser video converter', async () => {
    const source = await import('../src/browser/video.ts?raw');

    expect(source.default).not.toMatch(/\bMediaRecorder\b/);
    expect(source.default).not.toMatch(/\bcaptureStream\b/);
  });

  it('reports unavailable video support when WebCodecs are absent', async () => {
    const originalOffscreenCanvas = globalThis.OffscreenCanvas;
    const originalCreateImageBitmap = globalThis.createImageBitmap;
    const originalVideoDecoder = globalThis.VideoDecoder;
    const originalVideoEncoder = globalThis.VideoEncoder;
    try {
      Object.defineProperties(globalThis, {
        OffscreenCanvas: { configurable: true, value: undefined },
        createImageBitmap: { configurable: true, value: undefined },
        VideoDecoder: { configurable: true, value: undefined },
        VideoEncoder: { configurable: true, value: undefined },
      });

      await expect(detectBrowserCapabilities()).resolves.toMatchObject({
        image: false,
        video: false,
        codecs: { videoDecoderAvc: false, videoEncoderAvc: false },
      });
    } finally {
      Object.defineProperties(globalThis, {
        OffscreenCanvas: { configurable: true, value: originalOffscreenCanvas },
        createImageBitmap: { configurable: true, value: originalCreateImageBitmap },
        VideoDecoder: { configurable: true, value: originalVideoDecoder },
        VideoEncoder: { configurable: true, value: originalVideoEncoder },
      });
    }
  });

  it('creates a stable SHA-256 value for browser provenance metadata', async () => {
    await expect(sha256Hex(new TextEncoder().encode('browser-user-agent'))).resolves.toHaveLength(64);
  });

  it('hashes the browser user agent before it enters provenance metadata', async () => {
    await expect(hashBrowserUserAgent('browser-user-agent')).resolves.toMatch(/^[a-f0-9]{64}$/);
  });
});
