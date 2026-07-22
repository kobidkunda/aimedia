import { z } from 'zod';

/**
 * Shared contracts for the real visible-watermark removal feature.
 *
 * These schemas describe the browser → API → worker → engine boundary. They are
 * intentionally strict: no arbitrary processing parameters may flow from the
 * browser into FFmpeg or any native command surface. Only enumerated,
 * validated fields are accepted, and the engine receives pre-signed storage
 * URLs plus an approved mask — never raw user shell input.
 */

export const WatermarkProfileId = z.enum(['gemini-visible-v1']);
export type WatermarkProfileId = z.infer<typeof WatermarkProfileId>;

export const WatermarkMaskMode = z.enum(['auto', 'manual', 'profile']);
export type WatermarkMaskMode = z.infer<typeof WatermarkMaskMode>;

export const WatermarkQualityMode = z.enum(['fast', 'high']);
export type WatermarkQualityMode = z.infer<typeof WatermarkQualityMode>;

export const WatermarkInputKind = z.enum(['image', 'video']);
export type WatermarkInputKind = z.infer<typeof WatermarkInputKind>;

export const WatermarkErrorCode = z.enum([
  'invalid_attestation',
  'unsupported_kind',
  'asset_not_found',
  'asset_not_owned',
  'asset_not_finalized',
  'oversized_input',
  'over_duration',
  'over_resolution',
  'corrupt_media',
  'detection_below_threshold',
  'engine_unavailable',
  'engine_timeout',
  'engine_crash',
  'output_validation_failed',
  'insufficient_credits',
  'cancelled',
  'internal_error',
]);
export type WatermarkErrorCode = z.infer<typeof WatermarkErrorCode>;

export const VisibleWatermarkAttestation = z.object({
  accepted: z.literal(true),
  policyVersion: z.string().min(1).max(64),
  acceptedAt: z.string().datetime({ offset: true }),
  clientIpHash: z.string().min(8).max(128),
});
export type VisibleWatermarkAttestation = z.infer<typeof VisibleWatermarkAttestation>;

export const WatermarkMask = z.object({
  mode: WatermarkMaskMode,
  // Normalized rectangle in 0..1 coordinates relative to the source frame.
  rect: z
    .object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      w: z.number().min(0).max(1),
      h: z.number().min(0).max(1),
    })
    .optional(),
  // Reference to a persisted mask asset (PNG) for manual mode.
  assetId: z.string().min(1).optional(),
  dilation: z.number().int().min(0).max(64).default(0),
  feather: z.number().int().min(0).max(64).default(0),
  // Frame index for video (defaults to 0 / every frame for fixed overlays).
  frame: z.number().int().min(0).optional(),
});
export type WatermarkMask = z.infer<typeof WatermarkMask>;

export const WatermarkDetectionRequest = z.object({
  jobId: z.string().min(1),
  inputKind: WatermarkInputKind,
  profileId: WatermarkProfileId.default('gemini-visible-v1'),
  inputSignedUrl: z.string().url(),
  correlationId: z.string().optional(),
});
export type WatermarkDetectionRequest = z.infer<typeof WatermarkDetectionRequest>;

export const WatermarkDetectionResult = z.object({
  detected: z.boolean(),
  confidence: z.number().min(0).max(1),
  profileId: WatermarkProfileId,
  profileVersion: z.string().min(1),
  // Normalized rect when a mark is detected.
  rect: z
    .object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      w: z.number().min(0).max(1),
      h: z.number().min(0).max(1),
    })
    .nullable(),
  maskPreviewSignedUrl: z.string().url().nullable(),
  variants: z
    .array(
      z.object({
        variant: z.enum(['light', 'dark']),
        confidence: z.number().min(0).max(1),
        rect: z
          .object({
            x: z.number().min(0).max(1),
            y: z.number().min(0).max(1),
            w: z.number().min(0).max(1),
            h: z.number().min(0).max(1),
          })
          .nullable(),
      }),
    )
    .default([]),
});
export type WatermarkDetectionResult = z.infer<typeof WatermarkDetectionResult>;

export const WatermarkEngineRequest = z.object({
  jobId: z.string().min(1),
  operation: z.literal('remove_visible_watermark'),
  inputKind: WatermarkInputKind,
  qualityMode: WatermarkQualityMode,
  preserveAudio: z.boolean().default(true),
  outputFormat: z.string().min(1).max(8).optional(),
  profileId: WatermarkProfileId.default('gemini-visible-v1'),
  inputSignedUrl: z.string().url(),
  outputSignedUrl: z.string().url(),
  maskAssetSignedUrl: z.string().url().optional(),
  mask: WatermarkMask,
  attestation: VisibleWatermarkAttestation,
  correlationId: z.string().optional(),
});
export type WatermarkEngineRequest = z.infer<typeof WatermarkEngineRequest>;

export const WatermarkQualityMetrics = z.object({
  // Perceptual / structural change metrics used for output validation.
  insideMaskChanged: z.boolean(),
  outsideMaskChanged: z.boolean(),
  outsideMaskChangeMagnitude: z.number().min(0).max(1),
  outputChecksumDiffers: z.boolean(),
  blank: z.boolean(),
  transparent: z.boolean(),
  detectorConfidenceAfter: z.number().min(0).max(1),
  flicker: z.number().min(0).max(1).optional(),
  audioPreserved: z.boolean().optional(),
});
export type WatermarkQualityMetrics = z.infer<typeof WatermarkQualityMetrics>;

export const WatermarkEngineResult = z.object({
  jobId: z.string().min(1),
  success: z.boolean(),
  engine: z.string().min(1),
  engineVersion: z.string().min(1),
  outputSignedUrl: z.string().url(),
  profileId: WatermarkProfileId,
  profileVersion: z.string().min(1),
  detectorConfidence: z.number().min(0).max(1),
  metrics: WatermarkQualityMetrics,
  errorCode: WatermarkErrorCode.nullable(),
  errorMessage: z.string().nullable(),
});
export type WatermarkEngineResult = z.infer<typeof WatermarkEngineResult>;

export const WatermarkRemovalJobInput = z.object({
  operation: z.literal('remove_visible_watermark'),
  inputAssetId: z.string().min(1),
  inputKind: WatermarkInputKind,
  maskMode: WatermarkMaskMode,
  profileId: WatermarkProfileId.optional(),
  maskAssetId: z.string().min(1).optional(),
  outputFormat: z.string().min(1).max(8).optional(),
  qualityMode: WatermarkQualityMode,
  preserveAudio: z.boolean(),
  attestation: VisibleWatermarkAttestation,
  // Filled by the worker after detection.
  detectedRect: z
    .object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      w: z.number().min(0).max(1),
      h: z.number().min(0).max(1),
    })
    .optional(),
  detectorConfidence: z.number().min(0).max(1).optional(),
});
export type WatermarkRemovalJobInput = z.infer<typeof WatermarkRemovalJobInput>;

/**
 * Where the pixel work for a watermark-removal job runs. The default is the
 * browser (WebCodecs + Canvas) so we never pay for Playwright or a worker
 * round trip. Clients without WebCodecs (Safari, legacy Firefox) record
 * `server-fallback` and the job is published to the legacy fallback queue.
 */
export const WatermarkExecutionMode = z.enum(['browser', 'server-fallback']);
export type WatermarkExecutionMode = z.infer<typeof WatermarkExecutionMode>;

export const WatermarkBrowserDetection = z.object({
  /** Normalized bounding box of the visible Gemini overlay. */
  rect: z.object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
    w: z.number().min(0).max(1),
    h: z.number().min(0).max(1),
  }),
  /** Confidence reported by the browser-side detector in [0, 1]. */
  confidence: z.number().min(0).max(1),
  /** Engine + version that detected the overlay. */
  engine: z.string().min(1),
  engineVersion: z.string().min(1),
});
export type WatermarkBrowserDetection = z.infer<typeof WatermarkBrowserDetection>;

export const WatermarkBrowserResult = z.object({
  applied: z.boolean(),
  confidence: z.number().min(0).max(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  durationMs: z.number().int().nonnegative().nullable(),
  outputMimeType: z.string().min(1),
  outputChecksum: z.string().min(8).max(128),
  outputBytes: z.number().int().nonnegative(),
  detection: WatermarkBrowserDetection,
  /** Client-side metrics captured before upload; mirrors WatermarkQualityMetrics. */
  metrics: z.object({
    insideMaskChanged: z.boolean(),
    outputChecksumDiffers: z.boolean(),
    blank: z.boolean(),
    transparent: z.boolean(),
    audioPreserved: z.boolean().optional(),
  }),
  capturedAt: z.string().datetime({ offset: true }),
  userAgentHash: z.string().min(8).max(128),
});
export type WatermarkBrowserResult = z.infer<typeof WatermarkBrowserResult>;

export const WatermarkRemovalJobOutput = z.object({
  outputAssetId: z.string().min(1).nullable(),
  outputKind: WatermarkInputKind,
  reservedCredits: z.number().int().nonnegative(),
  settledCredits: z.number().int().nonnegative(),
  releasedCredits: z.number().int().nonnegative(),
  profileId: WatermarkProfileId.nullable(),
  profileVersion: z.string().nullable(),
  detectorConfidence: z.number().min(0).max(1).nullable(),
  metrics: WatermarkQualityMetrics.nullable(),
  errorCode: WatermarkErrorCode.nullable(),
});
export type WatermarkRemovalJobOutput = z.infer<typeof WatermarkRemovalJobOutput>;

export function isWatermarkJobInput(value: unknown): value is WatermarkRemovalJobInput {
  return WatermarkRemovalJobInput.safeParse(value).success;
}

/**
 * SynthID / invisible provenance disclosure copy. Any user-facing surface that
 * performs watermark removal MUST render this verbatim.
 */
export const WATERMARK_DISCLOSURE =
  'Visible overlay removed. Invisible provenance or content credentials may remain.';

export const WATERMARK_POLICY_VERSION = 'watermark-v1';
