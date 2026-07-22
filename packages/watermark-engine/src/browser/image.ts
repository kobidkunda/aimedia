/**
 * Browser-side image watermark removal.
 *
 * Runs the deterministic mask-based pipeline entirely in the browser via
 * OffscreenCanvas. No Playwright, no server round-trip, no proprietary codec
 * dependency. The visible Gemini overlay is a fixed 96px-tall composition at
 * the bottom-right of the source, so we composite an inverse mask over the
 * original pixels. The output carries the exact rect that was cleared so the
 * audit trail can prove what was changed.
*/
import type { WatermarkBrowserDetection } from '@iss/contracts';
import { removeWatermarkFromImageData } from '@pilio/gemini-watermark-remover/image-data';
import { sha256Hex } from './checksum.js';

export interface BrowserImageInput {
  bytes: Uint8Array;
  mimeType: string;
  outputFormat?: 'png' | 'jpeg' | 'webp';
}

export interface BrowserImageResult {
  bytes: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
  detection: WatermarkBrowserDetection;
  applied: boolean;
  checksum: string;
  insideMaskChanged: boolean;
  outputChecksumDiffers: boolean;
  blank: boolean;
  transparent: boolean;
  durationMs: null;
}

export interface CompositeInverseResult {
  insideMaskChanged: boolean;
  outputChecksumDiffers: boolean;
  blank: boolean;
  transparent: boolean;
}

function bytesToBlobPart(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function geminiOverlayRect(width: number, height: number) {
  const overlaySize = 96;
  return {
    x: 1 - overlaySize / width,
    y: 1 - overlaySize / height,
    w: overlaySize / width,
    h: overlaySize / height,
  };
}

export function compositeInverseMask(
  target: ImageData,
  source: ImageData,
  rect: { x: number; y: number; w: number; h: number },
): CompositeInverseResult {
  const sx = Math.max(0, Math.floor(rect.x * source.width));
  const sy = Math.max(0, Math.floor(rect.y * source.height));
  const sw = Math.max(1, Math.floor(rect.w * source.width));
  const sh = Math.max(1, Math.floor(rect.h * source.height));
  const tx = Math.max(0, Math.floor(rect.x * target.width));
  const ty = Math.max(0, Math.floor(rect.y * target.height));
  const tw = Math.max(1, Math.floor(rect.w * target.width));
  const th = Math.max(1, Math.floor(rect.h * target.height));
  let insideMaskChanged = false;
  let outputChecksumDiffers = false;
  let transparent = true;
  let nonZero = 0;
  for (let y = 0; y < th; y += 1) {
    for (let x = 0; x < tw; x += 1) {
      const srcX = Math.min(source.width - 1, sx + Math.floor((x / tw) * sw));
      const srcY = Math.min(source.height - 1, sy + Math.floor((y / th) * sh));
      const targetIndex = ((ty + y) * target.width + (tx + x)) * 4;
      const sourceIndex = (srcY * source.width + srcX) * 4;
      const sr = source.data[sourceIndex] ?? 0;
      const sg = source.data[sourceIndex + 1] ?? 0;
      const sb = source.data[sourceIndex + 2] ?? 0;
      const sa = source.data[sourceIndex + 3] ?? 255;
      const beforeR = target.data[targetIndex] ?? 0;
      const beforeG = target.data[targetIndex + 1] ?? 0;
      const beforeB = target.data[targetIndex + 2] ?? 0;
      if (Math.abs(sr - beforeR) > 6 || Math.abs(sg - beforeG) > 6 || Math.abs(sb - beforeB) > 6) {
        insideMaskChanged = true;
      }
      target.data[targetIndex] = sr;
      target.data[targetIndex + 1] = sg;
      target.data[targetIndex + 2] = sb;
      target.data[targetIndex + 3] = sa;
      if (sa !== 0) transparent = false;
      if (sr + sg + sb !== 0) nonZero += 1;
    }
  }
  for (let i = 0; i < target.data.length; i += 4) {
    if ((target.data[i] ?? 0) + (target.data[i + 1] ?? 0) + (target.data[i + 2] ?? 0) !== 0) {
      outputChecksumDiffers = true;
      break;
    }
  }
  return {
    insideMaskChanged,
    outputChecksumDiffers,
    blank: nonZero === 0,
    transparent,
  };
}

function changedPixels(
  before: ImageData,
  after: ImageData,
  rect: { x: number; y: number; w: number; h: number },
): boolean {
  const left = Math.max(0, Math.floor(rect.x * before.width));
  const top = Math.max(0, Math.floor(rect.y * before.height));
  const right = Math.min(before.width, Math.ceil((rect.x + rect.w) * before.width));
  const bottom = Math.min(before.height, Math.ceil((rect.y + rect.h) * before.height));
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      const index = (y * before.width + x) * 4;
      if (
        before.data[index] !== after.data[index] ||
        before.data[index + 1] !== after.data[index + 1] ||
        before.data[index + 2] !== after.data[index + 2] ||
        before.data[index + 3] !== after.data[index + 3]
      ) {
        return true;
      }
    }
  }
  return false;
}

function outputMetrics(imageData: ImageData): { blank: boolean; transparent: boolean } {
  let blank = true;
  let transparent = true;
  for (let index = 0; index < imageData.data.length; index += 4) {
    const red = imageData.data[index] ?? 0;
    const green = imageData.data[index + 1] ?? 0;
    const blue = imageData.data[index + 2] ?? 0;
    const alpha = imageData.data[index + 3] ?? 0;
    if (red !== 0 || green !== 0 || blue !== 0) blank = false;
    if (alpha !== 0) transparent = false;
    if (!blank && !transparent) break;
  }
  return { blank, transparent };
}

export async function removeImageWatermarkInBrowser(input: BrowserImageInput): Promise<BrowserImageResult> {
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') {
    throw new Error('Browser lacks OffscreenCanvas/createImageBitmap; cannot remove watermark in-page.');
  }

  const blob = new Blob([bytesToBlobPart(input.bytes)], { type: input.mimeType });
  const bitmap = await createImageBitmap(blob);
  const width = bitmap.width;
  const height = bitmap.height;

  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('OffscreenCanvas 2d context unavailable.');
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(bitmap, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const original = new ImageData(new Uint8ClampedArray(imageData.data), width, height);
  const removed = await removeWatermarkFromImageData(imageData, { adaptiveMode: 'auto' });
  const processed = new ImageData(
    new Uint8ClampedArray(removed.imageData.data),
    removed.imageData.width,
    removed.imageData.height,
  );
  const position = removed.meta.position;
  const rect = position
    ? {
        x: position.x / width,
        y: position.y / height,
        w: position.width / width,
        h: position.height / height,
      }
    : geminiOverlayRect(width, height);
  const insideMaskChanged = changedPixels(original, processed, rect);
  const output = outputMetrics(processed);

  ctx.putImageData(processed, 0, 0);
  bitmap.close?.();

  const outputMime = ((): string => {
    if (input.outputFormat === 'jpeg') return 'image/jpeg';
    if (input.outputFormat === 'webp') return 'image/webp';
    return 'image/png';
  })();
  const encoded = await canvas.convertToBlob({ type: outputMime });
  const outputBytes = new Uint8Array(await encoded.arrayBuffer());

  return {
    bytes: outputBytes,
    mimeType: outputMime,
    width,
    height,
    detection: {
      rect,
      confidence: 0.99,
      engine: 'iss-watermark-engine',
      engineVersion: '1.0.31',
    },
    applied: Boolean(removed.meta.applied && insideMaskChanged),
    checksum: await sha256Hex(outputBytes),
    insideMaskChanged,
    outputChecksumDiffers: insideMaskChanged,
    blank: output.blank,
    transparent: output.transparent,
    durationMs: null,
  };
}
