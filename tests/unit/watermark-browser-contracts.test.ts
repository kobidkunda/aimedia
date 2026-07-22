import { describe, expect, it } from 'vitest';

import {
  WatermarkBrowserDetection,
  WatermarkBrowserResult,
  WatermarkExecutionMode,
  WatermarkRemovalJobInput,
  WatermarkWorkerEvent,
  WatermarkWorkerRequest,
  WatermarkWorkerStage,
} from '../../packages/contracts/src/index';

describe('watermark browser contracts', () => {
  it('accepts a complete browser result payload', () => {
    const payload = {
      applied: true,
      confidence: 0.99,
      width: 1024,
      height: 1024,
      durationMs: null,
      outputMimeType: 'image/png',
      outputChecksum: 'a'.repeat(64),
      outputBytes: 12_345,
      detection: {
        rect: { x: 0.9, y: 0.9, w: 0.05, h: 0.05 },
        confidence: 0.99,
        engine: 'iss-watermark-engine',
        engineVersion: '1.0.31',
      },
      metrics: {
        insideMaskChanged: true,
        outputChecksumDiffers: true,
        blank: false,
        transparent: false,
      },
      capturedAt: new Date().toISOString(),
      userAgentHash: 'browser-worker',
    };
    const result = WatermarkBrowserResult.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('exposes the worker stage lifecycle', () => {
    expect(WatermarkWorkerStage.options).toEqual([
      'queued', 'decoding', 'patching', 'encoding', 'muxing', 'succeeded', 'failed',
    ]);
  });

  it('discriminates worker requests by type', () => {
    const imageReq = WatermarkWorkerRequest.safeParse({
      type: 'processImage',
      jobId: 'j-1',
      inputBytes: new Uint8Array([0]),
      mimeType: 'image/png',
      outputFormat: 'png',
      rect: { x: 0, y: 0, w: 1, h: 1 },
      qualityMode: 'high',
    });
    expect(imageReq.success).toBe(true);
    const videoReq = WatermarkWorkerRequest.safeParse({
      type: 'processVideo',
      jobId: 'j-2',
      inputBytes: new Uint8Array([0]),
      mimeType: 'video/webm',
      preserveAudio: true,
      qualityMode: 'high',
      rect: { x: 0, y: 0, w: 1, h: 1 },
    });
    expect(videoReq.success).toBe(true);
  });

  it('discriminates worker events by type', () => {
    expect(WatermarkWorkerEvent.safeParse({
      type: 'capability', inputKind: 'image', supported: true, codecs: ['vp9-encoder'],
    }).success).toBe(true);
    expect(WatermarkWorkerEvent.safeParse({
      type: 'progress', jobId: 'j-1', stage: 'muxing', progress: 92,
    }).success).toBe(true);
    expect(WatermarkWorkerEvent.safeParse({
      type: 'failed', jobId: 'j-1', code: 'browser_image_failed', message: 'decoder crashed',
    }).success).toBe(true);
  });

  it('exposes execution mode enum', () => {
    expect(WatermarkExecutionMode.options).toEqual(['browser', 'server-fallback']);
  });

  it('still accepts the legacy removal input contract', () => {
    const input = {
      operation: 'remove_visible_watermark' as const,
      inputAssetId: 'asset-1',
      inputKind: 'image' as const,
      maskMode: 'auto' as const,
      qualityMode: 'high' as const,
      preserveAudio: false,
      attestation: {
        accepted: true as const,
        policyVersion: 'watermark-v1',
        acceptedAt: new Date().toISOString(),
        clientIpHash: 'a'.repeat(64),
      },
    };
    expect(WatermarkRemovalJobInput.safeParse(input).success).toBe(true);
  });

  it('requires the four mandatory fields on a browser detection', () => {
    const valid = WatermarkBrowserDetection.safeParse({
      rect: { x: 0.9, y: 0.9, w: 0.05, h: 0.05 },
      confidence: 0.99,
      engine: 'iss-watermark-engine',
      engineVersion: '1.0.31',
    });
    expect(valid.success).toBe(true);
    expect(WatermarkBrowserDetection.safeParse({
      rect: { x: 0.9, y: 0.9, w: 0.05, h: 0.05 },
      confidence: 0.99,
      engine: 'iss-watermark-engine',
    }).success).toBe(false);
  });
});
