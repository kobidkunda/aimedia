import { inferMimeTypeFromPath, inferVideoMimeTypeFromPath, isVideoMimeType } from '@pilio/gemini-watermark-remover/node';

import { removeImageWatermark } from './image-remover.js';
import { removeVideoWatermark } from './video-remover.js';
import type { EngineImageResult, ImageProcessOptions, VideoProcessOptions } from './types.js';

export * from './errors.js';
export * from './types.js';
export * from './validation.js';
export { inspectImageWatermark, removeImageWatermark } from './image-remover.js';
export { removeVideoWatermark } from './video-remover.js';
export { inferMimeTypeFromPath, inferVideoMimeTypeFromPath, isVideoMimeType };

export async function processImage(input: Buffer, options: ImageProcessOptions = {}): Promise<EngineImageResult> {
  const mimeType = options.mimeType ?? 'image/png';
  const result = await removeImageWatermark({
    input,
    mimeType,
    outputFormat: options.outputFormat ?? (mimeType === 'image/jpeg' ? 'jpeg' : mimeType === 'image/webp' ? 'webp' : 'png'),
    filePath: options.filePath,
    aggressiveLocatedFallback: options.aggressiveLocatedFallback,
    locatedAggressiveRemoval: options.locatedAggressiveRemoval,
  });
  return {
    buffer: result.output,
    mimeType: result.outputMimeType,
    applied: result.metadata.applied,
    skipReason: result.metadata.skipReason,
    confidence: result.confidence,
    position: result.metadata.watermarkPosition
      ? { x: result.metadata.watermarkPosition.x, y: result.metadata.watermarkPosition.y, w: result.metadata.watermarkPosition.width, h: result.metadata.watermarkPosition.height }
      : null,
    meta: result.rawMetadata,
  };
}

export async function processVideo(inputPath: string, outputPath: string, options: VideoProcessOptions = {}): Promise<EngineImageResult> {
  const mimeType = options.mimeType ?? inferVideoMimeTypeFromPath(inputPath);
  if (!isVideoMimeType(mimeType)) throw new Error(`Unsupported video MIME type: ${mimeType}`);
  const result = await removeVideoWatermark({
    inputPath,
    outputPath,
    mimeType: mimeType as 'video/mp4' | 'video/webm' | 'video/quicktime',
    timeoutMs: options.timeoutMs ?? 15 * 60 * 1000,
    videoBitrate: options.videoBitrate,
  });
  return {
    buffer: result.output,
    mimeType: result.outputMimeType,
    applied: true,
    skipReason: result.metadata.skipReason,
    confidence: null,
    position: result.metadata.watermarkPosition
      ? { x: result.metadata.watermarkPosition.x, y: result.metadata.watermarkPosition.y, w: result.metadata.watermarkPosition.width, h: result.metadata.watermarkPosition.height }
      : null,
    meta: result.rawMetadata,
  };
}

export const watermarkEngine = { processImage, processVideo, isVideoMimeType };
export default watermarkEngine;
