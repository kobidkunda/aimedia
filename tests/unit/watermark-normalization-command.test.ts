import { describe, expect, it } from 'vitest';

import {
  WatermarkNormalizationCommand,
  WatermarkNormalizationStage,
  isWatermarkNormalizationCommand,
} from '../../packages/contracts/src/watermark-normalization';

describe('WatermarkNormalizationCommand', () => {
  it('accepts a fully populated normalize_upload command', () => {
    const value = {
      operation: 'normalize_upload',
      uploadSessionId: 'session-1',
      assetId: 'asset-1',
      sourceMime: 'video/mp4',
    };
    expect(isWatermarkNormalizationCommand(value)).toBe(true);
    expect(WatermarkNormalizationCommand.safeParse(value).success).toBe(true);
  });

  it('rejects legacy payloads missing assetId or sourceMime', () => {
    expect(isWatermarkNormalizationCommand({ operation: 'normalize_upload', uploadSessionId: 'session-1', assetId: 'asset-1' })).toBe(false);
    expect(isWatermarkNormalizationCommand({ operation: 'normalize_upload', uploadSessionId: 'session-1', sourceMime: 'video/mp4' })).toBe(false);
    expect(isWatermarkNormalizationCommand({ operation: 'normalize_upload', uploadSessionId: 'session-1' })).toBe(false);
    expect(isWatermarkNormalizationCommand({ operation: 'remove_visible_watermark', inputKind: 'video' })).toBe(false);
  });

  it('exposes the full stage lifecycle', () => {
    expect(WatermarkNormalizationStage.options).toEqual([
      'queued',
      'decoding',
      'transcoding',
      'validating',
      'publishing',
      'succeeded',
      'failed',
    ]);
  });
});
