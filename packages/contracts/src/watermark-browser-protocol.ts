import { z } from 'zod';

import {
  WatermarkBrowserResult,
  WatermarkInputKind,
  WatermarkQualityMode,
} from './watermark.js';

export const WatermarkWorkerStage = z.enum([
  'queued',
  'decoding',
  'patching',
  'encoding',
  'muxing',
  'succeeded',
  'failed',
]);
export type WatermarkWorkerStage = z.infer<typeof WatermarkWorkerStage>;

export const WatermarkWorkerRequest = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('processImage'),
    jobId: z.string().min(1),
    inputBytes: z.custom<Uint8Array>(),
    mimeType: z.string().min(1),
    outputFormat: z.string().min(1).max(8),
    rect: z.object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      w: z.number().min(0).max(1),
      h: z.number().min(0).max(1),
    }),
    qualityMode: WatermarkQualityMode,
  }),
  z.object({
    type: z.literal('processVideo'),
    jobId: z.string().min(1),
    inputBytes: z.custom<Uint8Array>(),
    mimeType: z.string().min(1),
    preserveAudio: z.boolean(),
    qualityMode: WatermarkQualityMode,
    rect: z.object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      w: z.number().min(0).max(1),
      h: z.number().min(0).max(1),
    }),
  }),
  z.object({ type: z.literal('cancel'), jobId: z.string().min(1) }),
  z.object({ type: z.literal('capability'), inputKind: WatermarkInputKind }),
]);
export type WatermarkWorkerRequest = z.infer<typeof WatermarkWorkerRequest>;

export const WatermarkWorkerEvent = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('progress'),
    jobId: z.string().min(1),
    stage: WatermarkWorkerStage,
    progress: z.number().min(0).max(100),
  }),
  z.object({
    type: z.literal('complete'),
    jobId: z.string().min(1),
    inputKind: WatermarkInputKind,
    output: WatermarkBrowserResult,
    /** Transferable bytes so the main thread uploads without a copy. */
    outputBytes: z.custom<Uint8Array>(),
    outputMimeType: z.string().min(1),
  }),
  z.object({
    type: z.literal('failed'),
    jobId: z.string().min(1),
    code: z.string().min(1).max(64),
    message: z.string().min(1).max(2000),
  }),
  z.object({
    type: z.literal('capability'),
    inputKind: WatermarkInputKind,
    supported: z.boolean(),
    codecs: z.array(z.string()).default([]),
  }),
]);
export type WatermarkWorkerEvent = z.infer<typeof WatermarkWorkerEvent>;

/**
 * The current installation of the npm engine. Surfaced in the audit trail so
 * the reported engine version never drifts from what actually ran.
 */
export const WATERMARK_ENGINE_PACKAGE = '@pilio/gemini-watermark-remover';
export const WATERMARK_ENGINE_VERSION = '1.0.31';
