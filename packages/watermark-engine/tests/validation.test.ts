import { describe, expect, it } from 'vitest';

import { WatermarkEngineError } from '../src/errors.js';
import { assertImageRemovalApplied, assertVideoRemovalApplied } from '../src/validation.js';

describe('assertImageRemovalApplied', () => {
  it('rejects an upstream result that did not apply a removal', () => {
    expect(() => {
      assertImageRemovalApplied({
        applied: false,
        skipReason: 'no-supported-watermark',
        decisionTier: null,
        watermarkPosition: null,
        alphaGain: 0,
        passCount: 0,
      });
    }).toThrow(WatermarkEngineError);

    try {
      assertImageRemovalApplied({
        applied: false,
        skipReason: 'no-supported-watermark',
        decisionTier: null,
        watermarkPosition: null,
        alphaGain: 0,
        passCount: 0,
      });
    } catch (error) {
      expect(error).toMatchObject({ code: 'WATERMARK_NOT_DETECTED' });
    }
  });

  it('permits metadata only after the upstream engine applied a removal', () => {
    expect(() => {
      assertImageRemovalApplied({
        applied: true,
        skipReason: null,
        decisionTier: 'detected',
        watermarkPosition: { x: 100, y: 200, width: 48, height: 48 },
        alphaGain: 0.9,
        passCount: 2,
      });
    }).not.toThrow();
  });

  it('rejects a video result that does not attest to a real removal', () => {
    const invoke = () => {
      assertVideoRemovalApplied({
        applied: false,
        skipReason: null,
        decisionTier: null,
        watermarkPosition: null,
        alphaGain: 0,
        passCount: 0,
        actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
        durationMs: null,
      });
    };

    expect(invoke).toThrow(WatermarkEngineError);
    try {
      invoke();
    } catch (error) {
      expect(error).toMatchObject({ code: 'WATERMARK_NOT_DETECTED' });
    }
  });
});
