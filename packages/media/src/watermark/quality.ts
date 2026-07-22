import { z } from 'zod';
import type { WatermarkQualityMetrics, WatermarkErrorCode } from '@iss/contracts';
import type { NormalizedRect } from './types.js';

export interface OutputValidationInput {
  inputKind: 'image' | 'video';
  inputChecksum: string;
  outputChecksum: string;
  width?: number | null;
  height?: number | null;
  durationMs?: number | null;
  hasAudio?: boolean;
  preserveAudio?: boolean;
  /** Localized-change analysis produced by the engine or computed post-hoc. */
  insideMaskChanged: boolean;
  outsideMaskChanged: boolean;
  outsideMaskChangeMagnitude: number;
  blank: boolean;
  transparent: boolean;
  detectorConfidenceAfter: number;
  flicker?: number;
  audioPreserved?: boolean;
}

export interface OutputValidationResult {
  ok: boolean;
  errorCode: WatermarkErrorCode | null;
  reason?: string;
  metrics: WatermarkQualityMetrics;
}

/**
 * Deterministic output validation. A job must not succeed merely because the
 * engine produced a file. We require the output to differ from the input, to
 * change inside the mask, to stay stable outside it, and (for video) to keep
 * its audio when requested.
 */
export function validateWatermarkOutput(
  input: OutputValidationInput,
  detectionThreshold: number,
  mask: NormalizedRect | null,
): OutputValidationResult {
  const metrics: WatermarkQualityMetrics = {
    insideMaskChanged: input.insideMaskChanged,
    outsideMaskChanged: input.outsideMaskChanged,
    outsideMaskChangeMagnitude: input.outsideMaskChangeMagnitude,
    outputChecksumDiffers: input.inputChecksum !== input.outputChecksum,
    blank: input.blank,
    transparent: input.transparent,
    detectorConfidenceAfter: input.detectorConfidenceAfter,
    flicker: input.flicker,
    audioPreserved: input.inputKind === 'video' ? input.audioPreserved : undefined,
  };

  if (!metrics.outputChecksumDiffers) {
    return { ok: false, errorCode: 'output_validation_failed', reason: 'output identical to input', metrics };
  }
  if (input.blank) {
    return { ok: false, errorCode: 'output_validation_failed', reason: 'output is blank', metrics };
  }
  if (input.transparent && input.inputKind === 'image') {
    return { ok: false, errorCode: 'output_validation_failed', reason: 'output is transparent', metrics };
  }
  if (!input.insideMaskChanged) {
    return { ok: false, errorCode: 'output_validation_failed', reason: 'no change inside mask region', metrics };
  }
  if (input.outsideMaskChangeMagnitude > 0.25) {
    return { ok: false, errorCode: 'output_validation_failed', reason: 'excessive change outside mask', metrics };
  }
  if (input.detectorConfidenceAfter >= detectionThreshold) {
    return {
      ok: false,
      errorCode: 'output_validation_failed',
      reason: 'watermark still detected above threshold',
      metrics,
    };
  }
  if (input.inputKind === 'video' && input.preserveAudio && input.hasAudio && input.audioPreserved === false) {
    return { ok: false, errorCode: 'output_validation_failed', reason: 'audio not preserved', metrics };
  }

  void mask;
  return { ok: true, errorCode: null, metrics };
}

export const OutputValidationSchema = z.object({
  ok: z.boolean(),
  errorCode: z.string().nullable(),
  reason: z.string().optional(),
  metrics: z.object({}).passthrough(),
});
