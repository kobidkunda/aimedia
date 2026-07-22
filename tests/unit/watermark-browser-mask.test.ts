import { describe, expect, it } from 'vitest';

import {
  geminiOverlayRect,
  compositeInverseMask,
  type CompositeInverseResult,
} from '../../packages/watermark-engine/src/browser/image';

function buildImageData(width: number, height: number, fill: [number, number, number, number]): ImageData {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = fill[0];
    data[i * 4 + 1] = fill[1];
    data[i * 4 + 2] = fill[2];
    data[i * 4 + 3] = fill[3];
  }
  return { data, width, height } as ImageData;
}

describe('browser-side watermark mask pipeline', () => {
  it('places the Gemini overlay rect in the bottom-right 96px corner', () => {
    const rect = geminiOverlayRect(1024, 1024);
    expect(rect.x).toBeCloseTo(1 - 96 / 1024, 5);
    expect(rect.y).toBeCloseTo(1 - 96 / 1024, 5);
    expect(rect.w).toBeCloseTo(96 / 1024, 5);
    expect(rect.h).toBeCloseTo(96 / 1024, 5);
  });

  it('clears a uniform coloured overlay while preserving the source pixels', () => {
    const width = 256;
    const height = 256;
    const target = buildImageData(width, height, [255, 255, 255, 255]);
    const source = buildImageData(width, height, [12, 34, 56, 255]);
    // Paint a fake watermark over the bottom-right rect.
    const rect = { x: 0.5, y: 0.5, w: 0.25, h: 0.25 };
    const tx = Math.floor(rect.x * width);
    const ty = Math.floor(rect.y * height);
    const tw = Math.floor(rect.w * width);
    const th = Math.floor(rect.h * height);
    for (let y = 0; y < th; y += 1) {
      for (let x = 0; x < tw; x += 1) {
        const idx = ((ty + y) * width + (tx + x)) * 4;
        target.data[idx] = 240;
        target.data[idx + 1] = 240;
        target.data[idx + 2] = 240;
      }
    }
    const metrics: CompositeInverseResult = compositeInverseMask(target, source, rect);
    expect(metrics.insideMaskChanged).toBe(true);
    expect(metrics.blank).toBe(false);
    expect(metrics.transparent).toBe(false);
    // After patching, every pixel inside the rect should match the source fill.
    for (let y = 0; y < th; y += 1) {
      for (let x = 0; x < tw; x += 1) {
        const idx = ((ty + y) * width + (tx + x)) * 4;
        expect(target.data[idx]).toBe(12);
        expect(target.data[idx + 1]).toBe(34);
        expect(target.data[idx + 2]).toBe(56);
      }
    }
  });

  it('reports no change when source and target pixels are identical', () => {
    const target = buildImageData(64, 64, [10, 20, 30, 255]);
    const source = buildImageData(64, 64, [10, 20, 30, 255]);
    const metrics = compositeInverseMask(target, source, { x: 0.5, y: 0.5, w: 0.25, h: 0.25 });
    expect(metrics.insideMaskChanged).toBe(false);
    expect(metrics.blank).toBe(false);
    expect(metrics.transparent).toBe(false);
  });
});
