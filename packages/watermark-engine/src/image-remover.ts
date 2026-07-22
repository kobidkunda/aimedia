import sharp from 'sharp';
import { removeWatermarkFromBuffer } from '@pilio/gemini-watermark-remover/node';

import { WatermarkEngineError } from './errors.js';
import { imageDetectionConfidence, metadataRecord, normalizeImageMetadata } from './metadata.js';
import type { ImageMimeType, RemoveImageInput, RemoveImageResult, WatermarkRemovalMetadata } from './types.js';
import { assertImageRemovalApplied, imageMimeForFormat } from './validation.js';

const SHARP_FORMAT_BY_MIME: Record<ImageMimeType, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/webp': 'webp',
};

interface ImageDataLike {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

function asBuffer(value: Buffer | Uint8Array | ArrayBuffer): Buffer {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value.buffer, value.byteOffset, value.byteLength);
  return Buffer.from(value);
}

type DecodedImage = {
  width: number;
  height: number;
  output: Buffer;
  metadata: WatermarkRemovalMetadata;
  rawMetadata: Record<string, unknown>;
};

async function runImageSdk(input: RemoveImageInput): Promise<DecodedImage> {
  const source = sharp(input.input, { failOn: 'error' });
  const sourceMetadata = await source.metadata();
  const expectedFormat = SHARP_FORMAT_BY_MIME[input.mimeType];
  if (sourceMetadata.format !== expectedFormat) {
    throw new WatermarkEngineError(
      `Declared ${input.mimeType} does not match the decoded ${sourceMetadata.format ?? 'unknown'} input.`,
      'INVALID_MEDIA_TYPE',
    );
  }
  if (!sourceMetadata.width || !sourceMetadata.height) {
    throw new WatermarkEngineError('Image dimensions could not be decoded.', 'INVALID_MEDIA_TYPE');
  }

  const result = await removeWatermarkFromBuffer(input.input, {
    mimeType: input.mimeType,
    filePath: input.filePath,
    aggressiveLocatedFallback: input.aggressiveLocatedFallback,
    locatedAggressiveRemoval: input.locatedAggressiveRemoval,
    decodeImageData: async (bytes): Promise<ImageDataLike> => {
      const { data, info } = await sharp(asBuffer(bytes)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      return {
        width: info.width,
        height: info.height,
        data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength),
      };
    },
    encodeImageData: async (imageData): Promise<Buffer> => {
      const pixels = Buffer.from(imageData.data.buffer, imageData.data.byteOffset, imageData.data.byteLength);
      const output = sharp(pixels, {
        raw: { width: imageData.width, height: imageData.height, channels: 4 },
      });
      if (input.outputFormat === 'jpeg') return output.jpeg().toBuffer();
      if (input.outputFormat === 'webp') return output.webp().toBuffer();
      return output.png().toBuffer();
    },
  });

  const metadata = normalizeImageMetadata(result.meta);
  const output = result.buffer;
  const outputMimeType = imageMimeForFormat(input.outputFormat);
  const outputMetadata = await sharp(output, { failOn: 'error' }).metadata();
  if (outputMetadata.format !== SHARP_FORMAT_BY_MIME[outputMimeType]
    || outputMetadata.width !== sourceMetadata.width
    || outputMetadata.height !== sourceMetadata.height) {
    throw new WatermarkEngineError('Image output did not preserve the expected dimensions and format.', 'OUTPUT_VALIDATION_FAILED');
  }

  return {
    width: sourceMetadata.width,
    height: sourceMetadata.height,
    output,
    metadata,
    rawMetadata: metadataRecord(result.meta),
  };
}

export async function inspectImageWatermark(input: RemoveImageInput): Promise<{
  width: number;
  height: number;
  metadata: WatermarkRemovalMetadata;
  confidence: number | null;
}> {
  const result = await runImageSdk(input);
  return {
    width: result.width,
    height: result.height,
    metadata: result.metadata,
    confidence: imageDetectionConfidence(result.rawMetadata),
  };
}

export async function removeImageWatermark(input: RemoveImageInput): Promise<RemoveImageResult> {
  const result = await runImageSdk(input);
  assertImageRemovalApplied(result.metadata);
  const outputMimeType = imageMimeForFormat(input.outputFormat);
  return {
    output: result.output,
    outputMimeType,
    width: result.width,
    height: result.height,
    metadata: result.metadata,
    confidence: imageDetectionConfidence(result.rawMetadata),
    rawMetadata: result.rawMetadata,
  };
}
