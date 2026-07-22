import type { WatermarkMaskMode, WatermarkInputKind, WatermarkQualityMode } from '@iss/contracts';

export type { WatermarkMaskMode, WatermarkInputKind, WatermarkQualityMode };

/** Normalized 0..1 rectangle on the source frame. */
export interface NormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DetectedMark {
  detected: boolean;
  confidence: number;
  profileId: string;
  profileVersion: string;
  rect: NormalizedRect | null;
}

export interface PricingEstimate {
  /** Maximum reservation shown before processing. */
  reservation: number;
  /** Estimated (likely) cost. */
  estimated: number;
  currency: 'credit';
}

export type WorkerStage =
  | 'VALIDATING'
  | 'DOWNLOADING'
  | 'PROBING'
  | 'REMOVING_WATERMARK'
  | 'DETECTING'
  | 'WAITING_FOR_MASK_CONFIRMATION'
  | 'PROCESSING'
  | 'VALIDATING_OUTPUT'
  | 'UPLOADING'
  | 'FINALIZING'
  | 'COMPLETED';

export const WORKER_STAGES: WorkerStage[] = [
  'VALIDATING',
  'DOWNLOADING',
  'PROBING',
  'REMOVING_WATERMARK',
  'DETECTING',
  'WAITING_FOR_MASK_CONFIRMATION',
  'PROCESSING',
  'VALIDATING_OUTPUT',
  'UPLOADING',
  'FINALIZING',
  'COMPLETED',
];
