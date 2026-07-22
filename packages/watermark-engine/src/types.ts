export type ImageMimeType = 'image/png' | 'image/jpeg' | 'image/webp';
export type ImageOutputFormat = 'png' | 'jpeg' | 'webp';
export type VideoMimeType = 'video/mp4' | 'video/webm' | 'video/quicktime';

export interface WatermarkPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WatermarkRemovalMetadata {
  applied: boolean;
  skipReason: string | null;
  decisionTier: string | null;
  watermarkPosition: WatermarkPosition | null;
  alphaGain: number;
  passCount: number;
}

export interface RemoveImageInput {
  input: Buffer;
  mimeType: ImageMimeType;
  outputFormat: ImageOutputFormat;
  filePath?: string;
  aggressiveLocatedFallback?: boolean;
  locatedAggressiveRemoval?: boolean;
}

export interface RemoveImageResult {
  output: Buffer;
  outputMimeType: ImageMimeType;
  width: number;
  height: number;
  metadata: WatermarkRemovalMetadata;
  confidence: number | null;
  rawMetadata: Record<string, unknown>;
}

export interface RemoveVideoInput {
  inputPath: string;
  outputPath: string;
  mimeType: VideoMimeType;
  timeoutMs: number;
  videoBitrate?: number;
}

export interface RemoveVideoResult {
  output: Buffer;
  outputMimeType: VideoMimeType;
  metadata: WatermarkRemovalMetadata & {
    actualDenoiseBackend: string | null;
    actualControls: Record<string, unknown> | null;
    durationMs: number | null;
  };
  rawMetadata: Record<string, unknown>;
}

export interface EngineImageResult {
  buffer: Buffer;
  mimeType: string;
  applied: boolean;
  skipReason: string | null;
  confidence: number | null;
  position: { x: number; y: number; w: number; h: number } | null;
  meta: Record<string, unknown>;
}

export interface ImageProcessOptions {
  mimeType?: ImageMimeType;
  outputFormat?: ImageOutputFormat;
  filePath?: string;
  aggressiveLocatedFallback?: boolean;
  locatedAggressiveRemoval?: boolean;
}

export interface VideoProcessOptions {
  mimeType?: VideoMimeType;
  timeoutMs?: number;
  videoBitrate?: number;
}
