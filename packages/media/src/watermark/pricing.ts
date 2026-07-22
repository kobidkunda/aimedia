import type { NormalizedRect, PricingEstimate } from './types.js';
import type { WatermarkInputKind, WatermarkQualityMode } from '@iss/contracts';

export interface PricingConfig {
  imageBase: number;
  imagePerMegapixel: number;
  videoBase: number;
  videoPerSecond720p: number;
  videoPerSecond1080p: number;
  videoPerSecond4k: number;
  highQualityMultiplier: number;
}

export const DEFAULT_PRICING: PricingConfig = {
  imageBase: 2,
  imagePerMegapixel: 2,
  videoBase: 5,
  videoPerSecond720p: 1,
  videoPerSecond1080p: 2,
  videoPerSecond4k: 6,
  highQualityMultiplier: 1.5,
};

export function loadPricingConfig(overrides: Partial<PricingConfig> = {}): PricingConfig {
  return { ...DEFAULT_PRICING, ...overrides };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Workload-based credit estimate. The reservation shown to the user is the
 * maximum possible cost (high-quality surcharge always applied to the ceiling),
 * while the estimated value is the more likely spend for the selected mode.
 */
export function estimateWatermarkCost(params: {
  inputKind: WatermarkInputKind;
  qualityMode: WatermarkQualityMode;
  width?: number | null;
  height?: number | null;
  durationSec?: number | null;
  config?: Partial<PricingConfig>;
}): PricingEstimate {
  const config = loadPricingConfig(params.config);
  let base = 0;
  let estimated = 0;

  if (params.inputKind === 'image') {
    const megapixels = params.width && params.height
      ? (params.width * params.height) / 1_000_000
      : 1;
    base = config.imageBase + config.imagePerMegapixel * megapixels;
    estimated = base;
  } else {
    const seconds = clamp(params.durationSec ?? 0, 0, 3600);
    let perSecond = config.videoPerSecond1080p;
    const longEdge = Math.max(params.width ?? 0, params.height ?? 0);
    if (longEdge >= 3000) perSecond = config.videoPerSecond4k;
    else if (longEdge <= 1280) perSecond = config.videoPerSecond720p;
    base = config.videoBase + perSecond * seconds;
    estimated = base;
  }

  // Reservation ceiling always includes the high-quality surcharge.
  const reservation = Math.ceil(base * config.highQualityMultiplier);
  if (params.qualityMode === 'high') {
    estimated = Math.ceil(estimated * config.highQualityMultiplier);
  } else {
    estimated = Math.ceil(estimated);
  }

  return { reservation, estimated, currency: 'credit' };
}

export function maskAreaFraction(rect: NormalizedRect | null): number {
  if (!rect) return 0;
  return clamp(rect.w * rect.h, 0, 1);
}
