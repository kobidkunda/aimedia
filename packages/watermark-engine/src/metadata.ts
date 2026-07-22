import type { WatermarkRemovalMetadata, WatermarkPosition } from './types.js';

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value !== null && typeof value === 'object' ? value as UnknownRecord : {};
}

function asFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asNullableString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function asPosition(value: unknown): WatermarkPosition | null {
  const position = asRecord(value);
  const width = asFiniteNumber(position.width ?? position.w, NaN);
  const height = asFiniteNumber(position.height ?? position.h, NaN);
  const x = asFiniteNumber(position.x, NaN);
  const y = asFiniteNumber(position.y, NaN);
  if (![x, y, width, height].every(Number.isFinite)) return null;
  return { x, y, width, height };
}

export function metadataRecord(value: unknown): UnknownRecord {
  return asRecord(value);
}

export function normalizeImageMetadata(value: unknown): WatermarkRemovalMetadata {
  const meta = asRecord(value);
  return {
    applied: meta.applied === true,
    skipReason: asNullableString(meta.skipReason),
    decisionTier: asNullableString(meta.decisionTier),
    watermarkPosition: asPosition(meta.position ?? meta.watermarkPosition),
    alphaGain: asFiniteNumber(meta.alphaGain),
    passCount: asFiniteNumber(meta.passCount),
  };
}

export function imageDetectionConfidence(value: unknown): number | null {
  const detection = asRecord(asRecord(value).detection);
  const confidence = asFiniteNumber(detection.adaptiveConfidence, NaN);
  return Number.isFinite(confidence) ? confidence : null;
}

export function normalizeVideoMetadata(value: unknown): WatermarkRemovalMetadata & {
  actualDenoiseBackend: string | null;
  actualControls: UnknownRecord | null;
  durationMs: number | null;
} {
  const meta = asRecord(value);
  const durationMs = asFiniteNumber(meta.durationMs, NaN);
  const status = asNullableString(meta.status);
  return {
    ...normalizeImageMetadata(meta),
    // The public video SDK exposes the preview page's terminal status rather
    // than the image SDK's `applied` flag. A terminal success is the SDK's
    // attestation that it exported the processed video.
    applied: meta.applied === true || Boolean(status && /success|complete/i.test(status)),
    actualDenoiseBackend: asNullableString(meta.actualDenoiseBackend),
    actualControls: Object.keys(asRecord(meta.actualControls)).length > 0 ? asRecord(meta.actualControls) : null,
    durationMs: Number.isFinite(durationMs) ? durationMs : null,
  };
}
