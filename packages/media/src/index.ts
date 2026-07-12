import { execa } from 'execa';
import sharp from 'sharp';
import { mkdir, mkdtemp, rm, writeFile, readFile } from 'node:fs/promises';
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
  };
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
