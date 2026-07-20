import { access, readFile } from 'node:fs/promises';

import { removeVideoWatermarkFromFile } from '@pilio/gemini-watermark-remover/video';

import { WatermarkEngineError } from './errors.js';
import { metadataRecord, normalizeVideoMetadata } from './metadata.js';
import type { RemoveVideoInput, RemoveVideoResult } from './types.js';
import { assertVideoRemovalApplied } from './validation.js';

const SERVER_VIDEO_PRESET = {
  denoiseBackend: 'allenk-fdncnn-browser-spike',
  allowLowConfidence: false,
  adaptiveAlpha: true,
} as const;

export async function removeVideoWatermark(input: RemoveVideoInput): Promise<RemoveVideoResult> {
  await access(input.inputPath);
  const result = await removeVideoWatermarkFromFile(input.inputPath, {
    outputPath: input.outputPath,
    mimeType: input.mimeType,
    timeoutMs: input.timeoutMs,
    ...(typeof input.videoBitrate === 'number' ? { videoBitrate: input.videoBitrate } : {}),
    ...SERVER_VIDEO_PRESET,
  });
  const output = result.buffer.length > 0 ? result.buffer : await readFile(input.outputPath);
  if (output.length === 0) {
    throw new WatermarkEngineError('Video engine produced an empty output.', 'VIDEO_PROCESSING_FAILED');
  }

  const metadata = normalizeVideoMetadata(result.meta);
  assertVideoRemovalApplied(metadata);
  return {
    output,
    outputMimeType: result.mimeType as RemoveVideoResult['outputMimeType'],
    metadata,
    rawMetadata: metadataRecord(result.meta),
  };
}
