/**
 * Browser-side MP4 watermark removal using Mediabunny and WebCodecs.
 *
 * The source is decoded locally, each video sample is patched in an
 * OffscreenCanvas, then encoded as AVC into MP4. Audio is retained only through
 * Mediabunny's encoded-packet copy path; this module rejects unsupported audio
 * rather than silently changing or dropping it.
 */
import {
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  ALL_FORMATS,
  type AudioCodec,
} from 'mediabunny';

import { removeWatermarkFromImageData } from '@pilio/gemini-watermark-remover/image-data';
import { sha256Hex } from './checksum.js';
import { geminiOverlayRect, type CompositeInverseResult } from './image.js';

type ProgressStage = 'decoding' | 'patching' | 'encoding' | 'muxing';
type Rect = { x: number; y: number; w: number; h: number };

export interface BrowserVideoInput {
  bytes: Uint8Array;
  mimeType: string;
  preserveAudio: boolean;
}

export interface BrowserVideoResult {
  bytes: Uint8Array;
  mimeType: 'video/mp4';
  width: number;
  height: number;
  durationMs: number;
  insideMaskChanged: boolean;
  outputChecksumDiffers: boolean;
  blank: boolean;
  transparent: boolean;
  audioPreserved: boolean;
  audioPacketCopySupported: boolean;
  audioCodec: string | null;
  applied: boolean;
  checksum: string;
  rect: Rect;
  confidence: number;
}

export type BrowserVideoConversionProfile = {
  outputMimeType: 'video/mp4';
  video: {
    codec: 'avc';
    bitrate: number;
    forceTranscode: true;
  };
  audio: {
    forceTranscode: false;
  };
};

export type BrowserVideoPreflight = {
  hasVideo: boolean;
  videoDecodable: boolean;
  avcEncodable: boolean;
  hasAudio: boolean;
  audioCodec: string | null;
  audioPacketCopySupported: boolean;
};

const DEFAULT_VIDEO_BITRATE = 12_000_000;
const MIN_VIDEO_BITRATE = 1_000_000;
const MAX_VIDEO_BITRATE = 40_000_000;

function bytesToBlobPart(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function boundedBitrate(value: number | null): number {
  if (!Number.isFinite(value) || value === null || value <= 0) return DEFAULT_VIDEO_BITRATE;
  return Math.max(MIN_VIDEO_BITRATE, Math.min(MAX_VIDEO_BITRATE, Math.round(value)));
}

function frameChanged(before: ImageData, after: ImageData, rect: Rect): boolean {
  const left = Math.max(0, Math.floor(rect.x * before.width));
  const top = Math.max(0, Math.floor(rect.y * before.height));
  const right = Math.min(before.width, Math.ceil((rect.x + rect.w) * before.width));
  const bottom = Math.min(before.height, Math.ceil((rect.y + rect.h) * before.height));
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      const index = (y * before.width + x) * 4;
      if (
        before.data[index] !== after.data[index]
        || before.data[index + 1] !== after.data[index + 1]
        || before.data[index + 2] !== after.data[index + 2]
        || before.data[index + 3] !== after.data[index + 3]
      ) return true;
    }
  }
  return false;
}

function frameMetrics(imageData: ImageData): Pick<CompositeInverseResult, 'blank' | 'transparent'> {
  let blank = true;
  let transparent = true;
  for (let index = 0; index < imageData.data.length; index += 4) {
    const red = imageData.data[index] ?? 0;
    const green = imageData.data[index + 1] ?? 0;
    const blue = imageData.data[index + 2] ?? 0;
    const alpha = imageData.data[index + 3] ?? 0;
    if (red !== 0 || green !== 0 || blue !== 0) blank = false;
    if (alpha !== 0) transparent = false;
    if (!blank && !transparent) break;
  }
  return { blank, transparent };
}

export function buildBrowserVideoConversionProfile(input: {
  width: number;
  height: number;
  averageBitrate: number | null;
  hasAudio: boolean;
  audioCodec: string | null;
}): BrowserVideoConversionProfile {
  if (!Number.isInteger(input.width) || input.width <= 0 || !Number.isInteger(input.height) || input.height <= 0) {
    throw new Error('Video has invalid display dimensions.');
  }
  return {
    outputMimeType: 'video/mp4',
    video: {
      codec: 'avc',
      bitrate: boundedBitrate(input.averageBitrate),
      forceTranscode: true,
    },
    // Deliberately empty of audio codec, bitrate, processing, or resampling:
    // those would force an audio decode/re-encode instead of packet copying.
    audio: { forceTranscode: false },
  };
}

export function validateBrowserVideoPreflight(preflight: BrowserVideoPreflight): void {
  if (!preflight.hasVideo) throw new Error('The selected file has no video track.');
  if (!preflight.videoDecodable) throw new Error('This browser cannot decode the source video codec.');
  if (!preflight.avcEncodable) throw new Error('This browser cannot encode MP4 H.264/AVC at the source dimensions.');
  if (preflight.hasAudio && !preflight.audioPacketCopySupported) {
    throw new Error(
      `The source audio codec (${preflight.audioCodec ?? 'unknown'}) cannot be copied unchanged into MP4. `
      + 'This browser workflow does not re-encode or remove audio.',
    );
  }
}

export async function removeVideoWatermarkInBrowser(
  input: BrowserVideoInput,
  onProgress?: (stage: ProgressStage, progress: number) => void,
): Promise<BrowserVideoResult> {
  if (typeof VideoDecoder === 'undefined' || typeof VideoEncoder === 'undefined') {
    throw new Error('Browser lacks WebCodecs video decode/encode support.');
  }
  if (typeof OffscreenCanvas === 'undefined') {
    throw new Error('Browser lacks OffscreenCanvas; video watermark removal cannot run locally.');
  }

  onProgress?.('decoding', 2);
  const blob = new Blob([bytesToBlobPart(input.bytes)], { type: input.mimeType });
  const mediaInput = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });

  try {
    const videoTrack = await mediaInput.getPrimaryVideoTrack();
    const audioTrack = await mediaInput.getPrimaryAudioTrack();
    const hasAudio = Boolean(audioTrack);
    const [width, height, videoDecodable, averageBitrate, durationFromMetadata, audioCodec] = await Promise.all([
      videoTrack?.getDisplayWidth() ?? 0,
      videoTrack?.getDisplayHeight() ?? 0,
      videoTrack?.canDecode() ?? false,
      videoTrack?.getAverageBitrate() ?? null,
      mediaInput.getDurationFromMetadata().catch(() => null),
      audioTrack?.getCodec() ?? null,
    ]);
    const format = new Mp4OutputFormat({ fastStart: 'in-memory' });
    const profile = buildBrowserVideoConversionProfile({
      width,
      height,
      averageBitrate,
      hasAudio,
      audioCodec,
    });
    const avcEncodable = await VideoEncoder.isConfigSupported({
      codec: 'avc1.42001E',
      width,
      height,
      bitrate: profile.video.bitrate,
      framerate: 30,
      latencyMode: 'quality',
    }).then((result) => Boolean(result.supported)).catch(() => false);
    const audioPacketCopySupported = !hasAudio || (
      audioCodec !== null && format.getSupportedAudioCodecs().includes(audioCodec as AudioCodec)
    );

    validateBrowserVideoPreflight({
      hasVideo: Boolean(videoTrack),
      videoDecodable,
      avcEncodable,
      hasAudio,
      audioCodec,
      audioPacketCopySupported,
    });
    if (!videoTrack) throw new Error('The selected file has no video track.');
    const duration = durationFromMetadata ?? await mediaInput.computeDuration([videoTrack]);
    if (hasAudio && !input.preserveAudio) {
      throw new Error('Audio preservation is required for browser video watermark removal.');
    }

    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('OffscreenCanvas 2d context unavailable.');

    let rect = geminiOverlayRect(width, height);
    let metrics: CompositeInverseResult = {
      insideMaskChanged: false,
      outputChecksumDiffers: false,
      blank: false,
      transparent: false,
    };
    let processedFrames = 0;
    const estimatedFrames = await videoTrack.computePacketStats(90)
      .then((stats) => Math.max(1, Math.round((duration ?? 0) * stats.averagePacketRate)))
      .catch(() => null);
    const target = new BufferTarget();
    const output = new Output({ format, target });
    const conversion = await Conversion.init({
      input: mediaInput,
      output,
      tracks: 'primary',
      showWarnings: false,
      video: {
        codec: profile.video.codec,
        bitrate: profile.video.bitrate,
        forceTranscode: profile.video.forceTranscode,
        // `frameRate` is intentionally omitted: Mediabunny preserves source
        // timing rather than normalizing the stream to a synthetic rate.
        process: async (sample) => {
          sample.draw(context, 0, 0, width, height);
          const imageData = context.getImageData(0, 0, width, height);
          const original = new ImageData(new Uint8ClampedArray(imageData.data), width, height);
          const removed = await removeWatermarkFromImageData(imageData, { adaptiveMode: 'auto' });
          const processed = new ImageData(
            new Uint8ClampedArray(removed.imageData.data),
            removed.imageData.width,
            removed.imageData.height,
          );
          if (removed.meta.position) {
            rect = {
              x: removed.meta.position.x / width,
              y: removed.meta.position.y / height,
              w: removed.meta.position.width / width,
              h: removed.meta.position.height / height,
            };
          }
          const changed = frameChanged(original, processed, rect);
          const outputMetrics = frameMetrics(processed);
          metrics = {
            insideMaskChanged: metrics.insideMaskChanged || Boolean(removed.meta.applied && changed),
            outputChecksumDiffers: metrics.outputChecksumDiffers || changed,
            blank: outputMetrics.blank,
            transparent: outputMetrics.transparent,
          };
          context.putImageData(processed, 0, 0);
          processedFrames += 1;
          onProgress?.('patching', Math.min(94, Math.round(
            10 + 80 * Math.min(1, processedFrames / (estimatedFrames ?? Math.max(processedFrames, 1))),
          )));
          return canvas;
        },
      },
      audio: hasAudio ? profile.audio : { discard: true },
    });

    if (!conversion.isValid || conversion.discardedTracks.length > 0) {
      const reasons = conversion.discardedTracks.map(({ reason }) => reason).join(', ');
      throw new Error(`Browser video conversion is unavailable for this file: ${reasons || 'unsupported track configuration'}.`);
    }
    onProgress?.('encoding', 10);
    conversion.onProgress = (progress) => {
      onProgress?.('encoding', Math.min(97, Math.max(10, Math.round(progress * 95))));
    };
    await conversion.execute();
    onProgress?.('muxing', 98);

    if (!target.buffer) throw new Error('Browser MP4 export produced no output.');
    const bytes = new Uint8Array(target.buffer);
    if (bytes.byteLength === 0) throw new Error('Browser MP4 export produced an empty output.');
    if (!metrics.insideMaskChanged || metrics.blank || metrics.transparent) {
      throw new Error('No supported visible Gemini watermark was confidently removed. The original file is unchanged.');
    }
    onProgress?.('muxing', 100);

    return {
      bytes,
      mimeType: 'video/mp4',
      width,
      height,
      durationMs: Math.max(0, Math.round((duration ?? 0) * 1000)),
      insideMaskChanged: metrics.insideMaskChanged,
      outputChecksumDiffers: metrics.outputChecksumDiffers,
      blank: metrics.blank,
      transparent: metrics.transparent,
      audioPreserved: hasAudio ? audioPacketCopySupported : true,
      audioPacketCopySupported,
      audioCodec,
      applied: metrics.insideMaskChanged,
      checksum: await sha256Hex(bytes),
      rect,
      confidence: 0.99,
    };
  } finally {
    mediaInput.dispose();
  }
}
