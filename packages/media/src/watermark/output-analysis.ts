import type { NormalizedRect } from './types.js';

export type PixelChangeAnalysis = {
  insideMaskChanged: boolean;
  outsideMaskChanged: boolean;
  outsideMaskChangeMagnitude: number;
};

function averageDifference(
  source: Buffer,
  output: Buffer,
  width: number,
  height: number,
  mask: NormalizedRect,
  inside: boolean,
): number {
  let total = 0;
  let pixels = 0;
  const startX = Math.max(0, Math.floor(mask.x * width));
  const endX = Math.min(width, Math.ceil((mask.x + mask.w) * width));
  const startY = Math.max(0, Math.floor(mask.y * height));
  const endY = Math.min(height, Math.ceil((mask.y + mask.h) * height));

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const isInside = x >= startX && x < endX && y >= startY && y < endY;
      if (isInside !== inside) continue;
      const offset = (y * width + x) * 4;
      total += Math.abs((source[offset] ?? 0) - (output[offset] ?? 0));
      total += Math.abs((source[offset + 1] ?? 0) - (output[offset + 1] ?? 0));
      total += Math.abs((source[offset + 2] ?? 0) - (output[offset + 2] ?? 0));
      pixels += 3;
    }
  }

  return pixels === 0 ? 0 : total / (pixels * 255);
}

/** Measures actual decoded-pixel changes inside and outside a watermark area. */
export function analyzeLocalizedPixelChange(
  source: Buffer,
  output: Buffer,
  width: number,
  height: number,
  mask: NormalizedRect,
): PixelChangeAnalysis {
  if (source.length !== output.length || source.length !== width * height * 4) {
    throw new Error('cannot compare image buffers with different dimensions');
  }

  const inside = averageDifference(source, output, width, height, mask, true);
  const outside = averageDifference(source, output, width, height, mask, false);
  return {
    insideMaskChanged: inside > 1 / 255,
    outsideMaskChanged: outside > 1 / 255,
    outsideMaskChangeMagnitude: outside,
  };
}
