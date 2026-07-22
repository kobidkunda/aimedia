import { execa } from 'execa';
import sharp from 'sharp';
import { copyFile, mkdir, mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export interface MediaProbe {
  format: Record<string, unknown>;
  streams: Array<Record<string, unknown>>;
  durationMs: number | null;
  width: number | null;
  height: number | null;
  codec: string | null;
  hasAudio: boolean;
  formatName: string | null;
  videoCodec: string | null;
  videoProfile: string | null;
  pixelFormat: string | null;
  audioCodec: string | null;
  frameRate: { numerator: number; denominator: number } | null;
  bitRate: number | null;
}

export type VideoCompatibility =
  | { compatible: true }
  | { compatible: false; reason: 'container' | 'video-codec' | 'pixel-format' | 'audio-codec' | 'missing-video' };

export type BrowserVideoNormalization = {
  path: string;
  normalized: boolean;
  probe: MediaProbe;
};

function parseFrameRate(value: unknown): { numerator: number; denominator: number } | null {
  if (typeof value !== 'string') return null;
  const [numeratorText, denominatorText] = value.split('/');
  const numerator = Number(numeratorText);
  const denominator = Number(denominatorText);
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || numerator <= 0 || denominator <= 0) {
    return null;
  }
  return { numerator, denominator };
}

export async function probeMedia(path: string): Promise<MediaProbe> {
  const { stdout } = await execa('ffprobe', [
    '-v', 'error',
    '-print_format', 'json',
    '-show_format',
    '-show_streams',
    path,
  ]);
  const parsed = JSON.parse(stdout) as { format?: Record<string, unknown>; streams?: Array<Record<string, unknown>> };
  const streams = parsed.streams ?? [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.code_type === 'audio' || s.codec_type === 'audio');
  const duration = parsed.format?.duration ? Number(parsed.format.duration) * 1000 : null;
  return {
    format: parsed.format ?? {},
    streams,
    durationMs: Number.isFinite(duration) ? Math.round(duration as number) : null,
    width: video?.width ? Number(video.width) : null,
    height: video?.height ? Number(video.height) : null,
    codec: (video?.codec_name as string) ?? null,
    hasAudio: Boolean(audio),
    formatName: typeof parsed.format?.format_name === 'string' ? parsed.format.format_name : null,
    videoCodec: (video?.codec_name as string) ?? null,
    videoProfile: (video?.profile as string) ?? null,
    pixelFormat: (video?.pix_fmt as string) ?? null,
    audioCodec: (audio?.codec_name as string) ?? null,
    frameRate: parseFrameRate(video?.avg_frame_rate) ?? parseFrameRate(video?.r_frame_rate),
    bitRate: Number(video?.bit_rate ?? parsed.format?.bit_rate) || null,
  };
}

export function videoOutputForSource(mimeType: string): { contentType: string; extension: string } {
  switch (mimeType) {
    case 'video/webm':
      return { contentType: 'video/webm', extension: 'webm' };
    case 'video/quicktime':
      return { contentType: 'video/quicktime', extension: 'mov' };
    case 'video/x-m4v':
    case 'video/mp4':
    default:
      return { contentType: 'video/mp4', extension: 'mp4' };
  }
}

function hasSameFrameRate(
  source: MediaProbe['frameRate'],
  output: MediaProbe['frameRate'],
): boolean {
  if (!source || !output) return false;
  return source.numerator * output.denominator === output.numerator * source.denominator;
}

export function assertPreservedVideoProperties(source: MediaProbe, output: MediaProbe): void {
  if (!source.width || !source.height || !output.width || !output.height) {
    throw new Error('Video output is missing resolution metadata.');
  }
  if (source.width !== output.width || source.height !== output.height) {
    throw new Error(`Video output resolution changed from ${source.width}x${source.height} to ${output.width}x${output.height}.`);
  }
  if (!hasSameFrameRate(source.frameRate, output.frameRate)) {
    throw new Error('Video output frame rate changed during processing.');
  }
}

export function videoBitrateForSource(probe: MediaProbe): number | undefined {
  return probe.bitRate && probe.bitRate > 0 ? Math.round(probe.bitRate) : undefined;
}

/**
 * The delivery baseline is WebM/VP9 with 8-bit 4:2:0 video and Opus audio
 * when audio exists. This is decodable by the Chromium runtime used by the
 * product, unlike H.264/AAC in builds without proprietary codec support.
 */
export function inspectVideoCompatibility(probe: MediaProbe): VideoCompatibility {
  const formatNames = probe.formatName?.split(',').map((name) => name.trim()) ?? [];
  if (!formatNames.includes('webm')) return { compatible: false, reason: 'container' };
  if (!probe.videoCodec) return { compatible: false, reason: 'missing-video' };
  if (probe.videoCodec !== 'vp9') return { compatible: false, reason: 'video-codec' };
  if (probe.pixelFormat !== 'yuv420p') return { compatible: false, reason: 'pixel-format' };
  if (probe.hasAudio && probe.audioCodec !== 'opus') return { compatible: false, reason: 'audio-codec' };
  return { compatible: true };
}

/**
 * Converts arbitrary decodable video into a browser delivery baseline and
 * probes the result again before its caller can persist it.
 */
export async function normalizeVideoForBrowser(input: string, output: string): Promise<BrowserVideoNormalization> {
  const inputProbe = await probeMedia(input);
  const compatibility = inspectVideoCompatibility(inputProbe);
  if (compatibility.compatible) {
    await copyFile(input, output);
    const copiedProbe = await probeMedia(output);
    const copiedCompatibility = inspectVideoCompatibility(copiedProbe);
    if (!copiedCompatibility.compatible || !copiedProbe.width || !copiedProbe.height || copiedProbe.durationMs == null) {
      throw new Error('Copied video failed browser compatibility verification');
    }
    return { path: output, normalized: false, probe: copiedProbe };
  }

  await execa('ffmpeg', [
    '-y', '-i', input,
    '-map', '0:v:0', '-map', '0:a?',
    '-map_metadata', '0',
    '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-pix_fmt', 'yuv420p',
    '-c:a', 'libopus', '-b:a', '128k', '-ar', '48000',
    output,
  ]);

  const outputProbe = await probeMedia(output);
  const outputCompatibility = inspectVideoCompatibility(outputProbe);
  if (!outputCompatibility.compatible) {
    throw new Error(`Normalized video failed browser compatibility verification: ${outputCompatibility.reason}`);
  }
  if (!outputProbe.width || !outputProbe.height || outputProbe.durationMs == null) {
    throw new Error('Normalized video could not be decoded after transcoding');
  }
  return { path: output, normalized: true, probe: outputProbe };
}

async function tempDir(): Promise<string> {
  return mkdtemp(join(tmpdir(), 'iss-media-'));
}

export async function transcodeVideo(
  input: string,
  output: string,
  args: string[] = ['-c:v', 'libx264', '-preset', 'veryfast', '-c:a', 'aac'],
): Promise<string> {
  await execa('ffmpeg', ['-y', '-i', input, ...args, output]);
  return output;
}

export async function trimVideo(input: string, output: string, startSec: number, endSec: number): Promise<string> {
  await execa('ffmpeg', [
    '-y', '-i', input,
    '-ss', String(startSec),
    '-to', String(endSec),
    '-c', 'copy', output,
  ]);
  return output;
}

export async function resizeVideo(input: string, output: string, width: number, height: number): Promise<string> {
  await execa('ffmpeg', [
    '-y', '-i', input,
    '-vf', `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`,
    '-c:a', 'copy', output,
  ]);
  return output;
}

export async function joinVideos(inputs: string[], output: string): Promise<string> {
  if (inputs.length < 2) throw new Error('At least two inputs required');
  const dir = await tempDir();
  const listPath = join(dir, 'list.txt');
  const list = inputs.map((p) => `file '${p.replaceAll("'", "'\\''")}'`).join('\n');
  await writeFile(listPath, list);
  try {
    await execa('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', output]);
    return output;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function crossfadeJoin(inputs: string[], output: string, durationSec: number): Promise<string> {
  if (inputs.length < 2) throw new Error('At least two inputs required');
  const filter = inputs
    .map((_, i) => `[${i}:v]format=yuv420p,setpts=PTS-STARTPTS,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2[v${i}]`)
    .join(';');
  const xfade = inputs
    .slice(1)
    .map((_, i) => `xfade=transition=fade:duration=${durationSec}:offset=${i * 2}[x${i}]`)
    .join(',');
  await execa('ffmpeg', [
    '-y', ...inputs.flatMap((i) => ['-i', i]),
    '-filter_complex', `${filter};${xfade}`,
    '-map', `[x${inputs.length - 2}]`,
    '-c:v', 'libx264', '-preset', 'veryfast', '-c:a', 'aac', output,
  ]);
  return output;
}

export async function extractFrame(input: string, output: string, timeSec: number): Promise<string> {
  await execa('ffmpeg', ['-y', '-ss', String(timeSec), '-i', input, '-frames:v', '1', output]);
  return output;
}

export async function burnSubtitles(input: string, output: string, subtitlePath: string): Promise<string> {
  await execa('ffmpeg', [
    '-y', '-i', input,
    '-vf', `subtitles='${subtitlePath.replaceAll("'", "'\\''")}'`,
    '-c:a', 'copy', output,
  ]);
  return output;
}

export async function overlayImage(
  input: string,
  overlay: string,
  output: string,
  x = 0,
  y = 0,
): Promise<string> {
  await execa('ffmpeg', [
    '-y', '-i', input, '-i', overlay,
    '-filter_complex', `overlay=${x}:${y}`,
    '-c:a', 'copy', output,
  ]);
  return output;
}

export async function imageMetadata(buffer: Buffer) {
  return sharp(buffer).metadata();
}

export async function resizeImage(buffer: Buffer, width?: number, height?: number): Promise<Buffer> {
  return sharp(buffer).resize(width, height, { fit: 'inside', withoutEnlargement: true }).toBuffer();
}

export async function cropImage(buffer: Buffer, left: number, top: number, width: number, height: number): Promise<Buffer> {
  return sharp(buffer).extract({ left, top, width, height }).toBuffer();
}

export async function generateThumbnail(buffer: Buffer, width = 480): Promise<Buffer> {
  return sharp(buffer).resize(width, undefined, { fit: 'inside', withoutEnlargement: true }).toBuffer();
}

export async function renderWatermark(
  inputPath: string,
  outputPath: string,
  watermarkPath: string,
  opacity = 1,
): Promise<string> {
  await execa('ffmpeg', [
    '-y', '-i', inputPath, '-i', watermarkPath,
    '-filter_complex', `[1]format=rgba,colorchannelmixer=aa=${opacity}[wm];[0][wm]overlay=W-w-24:H-h-24`,
    '-c:a', 'copy', outputPath,
  ]);
  return outputPath;
}

export type ExportPresetName = 'reels' | 'shorts' | 'square' | 'landscape' | 'whatsapp' | 'ecommerce';

const PRESETS: Record<ExportPresetName, { width: number; height: number; maxSec: number }> = {
  reels: { width: 1080, height: 1920, maxSec: 60 },
  shorts: { width: 1080, height: 1920, maxSec: 60 },
  square: { width: 1080, height: 1080, maxSec: 120 },
  landscape: { width: 1920, height: 1080, maxSec: 120 },
  whatsapp: { width: 720, height: 1280, maxSec: 30 },
  ecommerce: { width: 1200, height: 1200, maxSec: 30 },
};

export function exportPreset(name: ExportPresetName) {
  return PRESETS[name];
}

export async function exportToPreset(input: string, output: string, preset: ExportPresetName): Promise<string> {
  const cfg = PRESETS[preset];
  await resizeVideo(input, output, cfg.width, cfg.height);
  return output;
}

/**
 * Runs a media processing function inside an isolated temp directory and
 * guarantees cleanup of temporary files even when the operation throws.
 */
export async function withTempDir<T>(fn: (dir: string) => Promise<T>): Promise<T> {
  const dir = await tempDir();
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function generatePoster(input: string, output: string, timeSec = 0): Promise<string> {
  await execa('ffmpeg', ['-y', '-ss', String(timeSec), '-i', input, '-frames:v', '1', '-q:v', '3', output]);
  return output;
}

export async function extractFrameAt(input: string, output: string, timeSec: number): Promise<string> {
  await execa('ffmpeg', ['-y', '-ss', String(timeSec), '-i', input, '-frames:v', '1', output]);
  return output;
}

/** Safely remux a video, copying streams, while preserving audio unless disabled. */
export async function remuxVideo(
  input: string,
  output: string,
  options: { preserveAudio: boolean; videoCodec?: string } = { preserveAudio: true },
): Promise<string> {
  const args = ['-y', '-i', input];
  if (options.preserveAudio) {
    args.push('-c', 'copy');
  } else {
    args.push('-an', '-c', 'copy');
  }
  args.push(output);
  await execa('ffmpeg', args);
  return output;
}

/** Parse `ffmpeg -progress` style output or a simple 'frame=..' line stream. */
export function parseFfmpegProgress(line: string): { frame?: number; timeSec?: number; fps?: number } {
  const out: { frame?: number; timeSec?: number; fps?: number } = {};
  const frame = line.match(/frame=\s*(\d+)/);
  if (frame) out.frame = Number(frame[1]);
  const time = line.match(/out_time_ms=(\d+)|time=(\d+:\d+:\d+\.\d+)/);
  if (time) {
    if (time[1]) out.timeSec = Number(time[1]) / 1_000_000;
    else if (time[2]) {
      const parts = time[2].split(':').map(Number);
      out.timeSec = (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0);
    }
  }
  const fps = line.match(/fps=\s*(\d+(?:\.\d+)?)/);
  if (fps) out.fps = Number(fps[1]);
  return out;
}

import { createHash } from 'node:crypto';

/** Normalize EXIF orientation of an image buffer using sharp. */
export async function normalizeOrientation(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer).rotate().toBuffer();
}

/** Computes sha256 of a buffer (mirrors storage sha256 for local use). */
export function sha256Local(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

// Shared media helpers stay light enough for web request handlers. The
// Playwright-backed watermark engine is intentionally worker-only.
export * as watermark from './watermark/index.js';
export {
  estimateWatermarkCost,
  loadPricingConfig,
  DEFAULT_PRICING,
  validateMediaForWatermark,
  loadLimits,
  ProgressTracker,
  CancellationToken,
  CancellationError,
  validateWatermarkOutput,
  analyzeLocalizedPixelChange,
  loadGeminiVisibleProfile,
  getProfile,
  type PricingConfig,
  type Limits,
  type WorkerStage,
  type NormalizedRect,
  type DetectedMark,
  type PricingEstimate,
  type ProgressReport,
} from './watermark/index.js';
