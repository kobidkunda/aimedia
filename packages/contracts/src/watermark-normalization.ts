import { z } from 'zod';

/**
 * Strict, validated command used by the media worker to convert a quarantined
 * video upload into the browser-delivery baseline (WebM/VP9/Opus/yuv420p).
 *
 * The worker rejects malformed commands with a `normalization_invalid_input`
 * queue event before mutating storage, so this command can never silently fall
 * into the generic media branch and trip the "inputPath or assetIds is
 * required" path.
 */
export const WatermarkNormalizationCommand = z.object({
  operation: z.literal('normalize_upload'),
  uploadSessionId: z.string().min(1),
  assetId: z.string().min(1),
  sourceMime: z.string().min(1),
});
export type WatermarkNormalizationCommand = z.infer<typeof WatermarkNormalizationCommand>;

export function isWatermarkNormalizationCommand(value: unknown): value is WatermarkNormalizationCommand {
  return WatermarkNormalizationCommand.safeParse(value).success;
}

export const WatermarkNormalizationStage = z.enum([
  'queued',
  'decoding',
  'transcoding',
  'validating',
  'publishing',
  'succeeded',
  'failed',
]);
export type WatermarkNormalizationStage = z.infer<typeof WatermarkNormalizationStage>;

export const WatermarkNormalizationResult = z.object({
  assetId: z.string().min(1),
  normalized: z.boolean(),
  videoCodec: z.string().nullable(),
  pixelFormat: z.string().nullable(),
  audioCodec: z.string().nullable(),
});
export type WatermarkNormalizationResult = z.infer<typeof WatermarkNormalizationResult>;
