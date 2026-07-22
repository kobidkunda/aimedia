import { z } from 'zod';

export const Limits = z.object({
  maxImageBytes: z.number().int().positive().default(100 * 1024 * 1024),
  maxVideoBytes: z.number().int().positive().default(100 * 1024 * 1024),
  maxVideoDurationSec: z.number().int().positive().default(60),
  maxPixels: z.number().int().positive().default(1920 * 1080),
  maxWidth: z.number().int().positive().default(1920),
  maxHeight: z.number().int().positive().default(1920),
});
export type Limits = z.infer<typeof Limits>;

export function loadLimits(overrides: Partial<Limits> = {}): Limits {
  return Limits.parse({
    maxImageBytes: Number(process.env.WATERMARK_MAX_IMAGE_BYTES ?? 100 * 1024 * 1024),
    maxVideoBytes: Number(process.env.WATERMARK_MAX_VIDEO_BYTES ?? 100 * 1024 * 1024),
    maxVideoDurationSec: Number(process.env.WATERMARK_MAX_VIDEO_SECONDS ?? process.env.WATERMARK_MAX_VIDEO_DURATION_SECONDS ?? 60),
    maxPixels: Number(process.env.WATERMARK_MAX_PIXELS ?? 1920 * 1080),
    maxWidth: Number(process.env.WATERMARK_MAX_WIDTH ?? 1920),
    maxHeight: Number(process.env.WATERMARK_MAX_HEIGHT ?? 1920),
    ...overrides,
  });
}

export interface ValidationInput {
  inputKind: 'image' | 'video';
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  bytes?: number | null;
}

export type ValidationResult =
  | { ok: true }
  | { ok: false; errorCode: string; reason: string };

/**
 * Centralized input guard for the watermark worker. Fails closed on any missing
 * dimension, oversize bytes, over-duration video, or unsupported resolution so
 * malformed media never reaches the engine.
 */
export function validateMediaForWatermark(input: ValidationInput, limits: Limits = loadLimits()): ValidationResult {
  const bytes = input.bytes ?? 0;
  if (bytes <= 0) {
    return { ok: false, errorCode: 'corrupt_media', reason: 'media has no readable bytes' };
  }

  const maxBytes = input.inputKind === 'video' ? limits.maxVideoBytes : limits.maxImageBytes;
  if (bytes > maxBytes) {
    return { ok: false, errorCode: 'oversized_input', reason: `media exceeds ${maxBytes} bytes` };
  }

  const width = input.width ?? 0;
  const height = input.height ?? 0;
  if (!width || !height) {
    return { ok: false, errorCode: 'corrupt_media', reason: 'media missing dimensions' };
  }

  if (width > limits.maxWidth || height > limits.maxHeight) {
    return { ok: false, errorCode: 'over_resolution', reason: 'media exceeds resolution limit' };
  }

  if (width * height > limits.maxPixels) {
    return { ok: false, errorCode: 'over_resolution', reason: 'media exceeds total pixel limit' };
  }

  if (input.inputKind === 'video') {
    const durationSec = input.durationMs ? input.durationMs / 1000 : 0;
    if (!durationSec || durationSec <= 0) {
      return { ok: false, errorCode: 'corrupt_media', reason: 'video missing duration' };
    }
    if (durationSec > limits.maxVideoDurationSec) {
      return {
        ok: false,
        errorCode: 'over_duration',
        reason: `video exceeds ${limits.maxVideoDurationSec}s`,
      };
    }
  }

  return { ok: true };
}
