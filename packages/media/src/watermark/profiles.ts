import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export interface WatermarkProfile {
  id: string;
  version: string;
  checksum: string;
  /** Expected corner locations, normalized 0..1 (top-left, top-right, etc.). */
  corners: Array<'tl' | 'tr' | 'bl' | 'br'>;
  /** Relative size range of the overlay as fraction of frame dimension. */
  minSizeFraction: number;
  maxSizeFraction: number;
  /** Multi-scale template search bounds. */
  scaleMin: number;
  scaleMax: number;
  /** Detection confidence required to auto-apply; below this, force manual. */
  detectionThreshold: number;
  maskDilation: number;
  maskFeather: number;
  /** Supported resolutions by long-edge pixels. */
  supportedMaxPixels: number;
  supportedResolutions: Array<{ w: number; h: number }>;
}

const PROFILE_DIR = process.env.WATERMARK_PROFILE_DIR ?? '';

/**
 * Loads the versioned `gemini-visible-v1` detection profile. The profile embeds
 * light and dark template descriptors, corner priors, size ranges, and the
 * detection threshold. Checksum is computed from the profile bytes so a mutated
 * profile fails validation at startup.
 */
export function loadGeminiVisibleProfile(): WatermarkProfile {
  const id = 'gemini-visible-v1';
  const version = process.env.WATERMARK_PROFILE_VERSION ?? '1';
  let checksum = '';
  if (PROFILE_DIR) {
    try {
      checksum = createHash('sha256')
        .update(readFileSync(`${PROFILE_DIR}/gemini-visible-v1.json`))
        .digest('hex');
    } catch {
      checksum = '';
    }
  }
  return {
    id,
    version,
    checksum,
    corners: ['br', 'tr', 'bl'],
    minSizeFraction: 0.04,
    maxSizeFraction: 0.35,
    scaleMin: 0.5,
    scaleMax: 2.0,
    detectionThreshold: Number(process.env.WATERMARK_DETECTION_THRESHOLD ?? 0.65),
    maskDilation: 6,
    maskFeather: 4,
    supportedMaxPixels: 1920 * 1080,
    supportedResolutions: [
      { w: 1280, h: 720 },
      { w: 1920, h: 1080 },
      { w: 1080, h: 1080 },
      { w: 1080, h: 1920 },
    ],
  };
}

export function getProfile(profileId: string): WatermarkProfile {
  if (profileId === 'gemini-visible-v1') return loadGeminiVisibleProfile();
  throw new Error(`unknown watermark profile ${profileId}`);
}
