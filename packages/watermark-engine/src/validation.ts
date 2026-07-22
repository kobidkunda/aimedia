import { WatermarkEngineError } from './errors.js';
import type { ImageMimeType, WatermarkRemovalMetadata } from './types.js';

const OUTPUT_MIME_BY_FORMAT = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
} as const;

const FORMAT_BY_MIME: Record<ImageMimeType, keyof typeof OUTPUT_MIME_BY_FORMAT> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/webp': 'webp',
};

export function imageMimeForFormat(format: keyof typeof OUTPUT_MIME_BY_FORMAT): ImageMimeType {
  return OUTPUT_MIME_BY_FORMAT[format];
}

export function imageFormatForMimeType(mimeType: ImageMimeType): keyof typeof OUTPUT_MIME_BY_FORMAT {
  return FORMAT_BY_MIME[mimeType];
}

export function assertImageRemovalApplied(metadata: WatermarkRemovalMetadata): void {
  if (!metadata.applied) {
    throw new WatermarkEngineError(
      'No supported Gemini visible watermark was confidently detected.',
      'WATERMARK_NOT_DETECTED',
      { skipReason: metadata.skipReason, decisionTier: metadata.decisionTier },
    );
  }

  if (!metadata.watermarkPosition) {
    throw new WatermarkEngineError(
      'The watermark engine reported removal without a detected watermark position.',
      'OUTPUT_VALIDATION_FAILED',
      { decisionTier: metadata.decisionTier },
    );
  }
}

export function assertVideoRemovalApplied(metadata: WatermarkRemovalMetadata): void {
  if (!metadata.applied) {
    throw new WatermarkEngineError(
      'No supported Gemini visible watermark was confidently detected in this video.',
      'WATERMARK_NOT_DETECTED',
      { skipReason: metadata.skipReason, decisionTier: metadata.decisionTier },
    );
  }
}
