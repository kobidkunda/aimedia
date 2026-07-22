import { describe, expect, it } from 'vitest';

import { analyzeLocalizedPixelChange } from '../../packages/media/src/watermark/output-analysis';

describe('analyzeLocalizedPixelChange', () => {
  it('measures a change inside the reported watermark area without inventing outside changes', () => {
    const source = Buffer.alloc(4 * 4 * 4);
    const output = Buffer.from(source);
    const pixel = (3 * 4 + 3) * 4;
    output[pixel] = 255;

    expect(analyzeLocalizedPixelChange(source, output, 4, 4, { x: 0.75, y: 0.75, w: 0.25, h: 0.25 }))
      .toEqual({ insideMaskChanged: true, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0 });
  });
});
