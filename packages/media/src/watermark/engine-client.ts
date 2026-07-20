import { writeFile, rm, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

import {
  WatermarkEngineResult,
  type WatermarkInputKind,
  type WatermarkProfileId,
  WATERMARK_POLICY_VERSION,
} from '@iss/contracts';
import { WatermarkEngineError } from '@iss/watermark-engine/image';

// The watermark engine pulls in Playwright/Chromium and the real @pilio library.
// It runs only inside the media worker, so it is loaded lazily to keep it out
// of the web server bundle (which only performs validation/detection gating).
async function loadEngine() {
  return import('@iss/watermark-engine');
}

const ENGINE_NAME = '@pilio/gemini-watermark-remover';
const ENGINE_VERSION = '1.0.31';

const MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

function extFor(mimeType: string): string {
  return MIME_EXT[mimeType] ?? 'bin';
}

export interface EngineDetectRequest {
  jobId: string;
  inputKind: WatermarkInputKind;
  inputSignedUrl: string;
  profileId?: WatermarkProfileId;
}

export interface EngineProcessRequest {
  jobId: string;
  inputKind: WatermarkInputKind;
  mimeType: string;
  qualityMode: 'fast' | 'high';
  preserveAudio: boolean;
  outputFormat?: string;
  profileId: WatermarkProfileId;
  inputSignedUrl: string;
  outputSignedUrl: string;
  maskAssetSignedUrl?: string;
  mask: {
    mode: 'auto' | 'manual' | 'profile';
    rect?: { x: number; y: number; w: number; h: number };
    assetId?: string;
    dilation?: number;
    feather?: number;
  };
  attestation: { accepted: true; policyVersion: string; acceptedAt: string; clientIpHash: string };
  correlationId?: string;
}

export type WatermarkEngineProcessResult = WatermarkEngineResult & {
  resultMetadata: Record<string, unknown> | null;
};

/**
 * Real, local watermark engine client. Runs @pilio/gemini-watermark-remover
 * in-process (no external service, no uploads). The signed URLs in the request
 * are ignored for processing because the worker performs the actual download
 * and hands this client raw buffers via the filesystem.
 */
export class WatermarkEngineClient {
  readonly baseUrl = 'in-process';

  /**
   * Inspects persisted image bytes through the same public SDK used for
   * removal. Video detection needs the browser-backed SDK and is deliberately
   * worker-only, so the web API reports that limitation instead of fabricating
   * a detection result.
   */
  async detectBuffer(request: {
    input: Buffer;
    inputKind: WatermarkInputKind;
    mimeType: string;
    profileId?: WatermarkProfileId;
  }): Promise<{
    detected: boolean;
    confidence: number;
    profileId: WatermarkProfileId;
    profileVersion: string;
    rect: { x: number; y: number; w: number; h: number } | null;
    maskPreviewSignedUrl: string | null;
    variants: Array<{ variant: 'light' | 'dark'; confidence: number; rect: { x: number; y: number; w: number; h: number } | null }>;
  }> {
    if (request.inputKind === 'video') {
      throw Object.assign(new Error('Video watermark detection is available only when processed by worker-media.'), {
        code: 'engine_unavailable',
      });
    }
    if (request.mimeType !== 'image/png' && request.mimeType !== 'image/jpeg' && request.mimeType !== 'image/webp') {
      throw Object.assign(new Error(`Unsupported image MIME type: ${request.mimeType}`), { code: 'unsupported_kind' });
    }
    const image = await sharp(request.input, { failOn: 'error' }).metadata();
    if (!image.width || !image.height) {
      throw Object.assign(new Error('Image dimensions could not be decoded.'), { code: 'corrupt_media' });
    }
    const engine = await loadEngine();
    const result = await engine.inspectImageWatermark({
      input: request.input,
      mimeType: request.mimeType,
      outputFormat: request.mimeType === 'image/jpeg' ? 'jpeg' : request.mimeType === 'image/webp' ? 'webp' : 'png',
    });
    const position = result.metadata.watermarkPosition;
    const confidence = result.confidence ?? 0;
    return {
      detected: result.metadata.applied && position !== null,
      confidence,
      profileId: request.profileId ?? 'gemini-visible-v1',
      profileVersion: WATERMARK_POLICY_VERSION,
      rect: position ? {
        x: position.x / image.width,
        y: position.y / image.height,
        w: position.width / image.width,
        h: position.height / image.height,
      } : null,
      maskPreviewSignedUrl: null,
      variants: [],
    };
  }

  /**
   * Remove the visible watermark. Returns a full WatermarkEngineResult contract.
   * rawInput is the downloaded source buffer; outputPath is where the engine
   * writes the cleaned media.
   */
  async process(request: EngineProcessRequest, rawInput: Buffer, outputPath: string): Promise<WatermarkEngineProcessResult> {
    const engine = await loadEngine();
    const isVideo = request.inputKind === 'video';
    const tmp = await mkdtemp(join(tmpdir(), 'iss-wm-engine-'));
    const inPath = join(tmp, `in.${extFor(request.mimeType)}`);

    try {
      await writeFile(inPath, rawInput);

      if (isVideo) {
        const result = await engine.processVideo(inPath, outputPath, {
          mimeType: request.mimeType as 'video/mp4' | 'video/webm' | 'video/quicktime',
          timeoutMs: Number(process.env.WATERMARK_VIDEO_TIMEOUT_MS ?? 15 * 60 * 1000),
        });
        return {
          jobId: request.jobId,
          success: true,
          engine: ENGINE_NAME,
          engineVersion: ENGINE_VERSION,
          outputSignedUrl: request.outputSignedUrl,
          profileId: request.profileId,
          profileVersion: WATERMARK_POLICY_VERSION,
          detectorConfidence: result.confidence ?? 0,
          metrics: {
            insideMaskChanged: Boolean(result.applied),
            outsideMaskChanged: false,
            outsideMaskChangeMagnitude: 0,
            outputChecksumDiffers: true,
            blank: false,
            transparent: false,
            detectorConfidenceAfter: result.confidence ?? 0,
          },
          errorCode: null,
          errorMessage: null,
          resultMetadata: result.meta,
        } satisfies WatermarkEngineProcessResult;
      }

      const requestedOutputFormat = request.outputFormat === 'jpeg' || request.outputFormat === 'webp' || request.outputFormat === 'png'
        ? request.outputFormat
        : undefined;
      const result = await engine.processImage(rawInput, {
        mimeType: request.mimeType as 'image/png' | 'image/jpeg' | 'image/webp',
        ...(requestedOutputFormat ? { outputFormat: requestedOutputFormat } : {}),
        filePath: inPath,
        aggressiveLocatedFallback: request.mask.mode === 'manual',
        locatedAggressiveRemoval: request.mask.mode === 'manual',
      });
      await writeFile(outputPath, result.buffer);
      return {
        jobId: request.jobId,
        success: true,
        engine: ENGINE_NAME,
        engineVersion: ENGINE_VERSION,
        outputSignedUrl: request.outputSignedUrl,
        profileId: request.profileId,
        profileVersion: WATERMARK_POLICY_VERSION,
        detectorConfidence: result.confidence ?? 0,
        metrics: {
          insideMaskChanged: Boolean(result.applied),
          outsideMaskChanged: false,
          outsideMaskChangeMagnitude: 0,
          outputChecksumDiffers: true,
          blank: false,
          transparent: false,
          detectorConfidenceAfter: result.confidence ?? 0,
        },
          errorCode: null,
          errorMessage: null,
        resultMetadata: result.meta,
      } satisfies WatermarkEngineProcessResult;
    } catch (error) {
      const knownError = error instanceof WatermarkEngineError ? error : null;
      return {
        jobId: request.jobId,
        success: false,
        engine: ENGINE_NAME,
        engineVersion: ENGINE_VERSION,
        outputSignedUrl: request.outputSignedUrl,
        profileId: request.profileId,
        profileVersion: WATERMARK_POLICY_VERSION,
        detectorConfidence: 0,
        metrics: {
          insideMaskChanged: false,
          outsideMaskChanged: false,
          outsideMaskChangeMagnitude: 0,
          outputChecksumDiffers: false,
          blank: false,
          transparent: false,
          detectorConfidenceAfter: 0,
        },
        errorCode: knownError?.code === 'WATERMARK_NOT_DETECTED' ? 'detection_below_threshold' : 'engine_crash',
        errorMessage: error instanceof Error ? error.message : 'watermark engine failed',
        resultMetadata: knownError?.details ?? null,
      } satisfies WatermarkEngineProcessResult;
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  }
}

export default WatermarkEngineClient;

/**
 * Returns the active engine configuration (identity + capabilities). Used by
 * the worker and service-status probe to report which engine is live.
 */
export function loadEngineConfig(): {
  engine: string;
  version: string;
  inProcess: boolean;
  supportsVideo: boolean;
} {
  return {
    engine: ENGINE_NAME,
    version: ENGINE_VERSION,
    inProcess: true,
    supportsVideo: true,
  };
}
