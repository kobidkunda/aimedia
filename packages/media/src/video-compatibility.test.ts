import { execa } from 'execa';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
  inspectVideoCompatibility,
  normalizeVideoForBrowser,
  probeMedia,
} from './index.js';

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe('browser video normalization', () => {
  it('normalizes a Gemini-style VP9 yuv444p WebM into a browser baseline WebM', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-compatibility-'));
    tempDirs.push(dir);
    const input = join(dir, 'gemini.webm');
    const output = join(dir, 'browser-safe.webm');

    await execa('ffmpeg', [
      '-y',
      '-f', 'lavfi', '-i', 'testsrc2=size=320x180:rate=24',
      '-t', '0.25',
      '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv444p',
      '-an', input,
    ]);

    expect(inspectVideoCompatibility(await probeMedia(input))).toEqual({
      compatible: false,
      reason: 'pixel-format',
    });

    const result = await normalizeVideoForBrowser(input, output);
    const normalized = await probeMedia(result.path);

    expect(result.normalized).toBe(true);
    expect(inspectVideoCompatibility(normalized)).toEqual({ compatible: true });
    expect(normalized.videoCodec).toBe('vp9');
    expect(normalized.pixelFormat).toBe('yuv420p');
    expect(normalized.audioCodec).toBeNull();
  });

  it('creates a VP9 yuv420p WebM delivery fallback', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'iss-video-compatibility-'));
    tempDirs.push(dir);
    const input = join(dir, 'source.webm');
    const output = join(dir, 'browser-fallback.webm');

    await execa('ffmpeg', [
      '-y',
      '-f', 'lavfi', '-i', 'testsrc2=size=320x180:rate=24',
      '-t', '0.25',
      '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv444p',
      '-an', input,
    ]);

    await execa('ffmpeg', [
      '-y', '-i', input,
      '-map', '0:v:0', '-map', '0:a?',
      '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-pix_fmt', 'yuv420p',
      '-c:a', 'libopus', '-b:a', '128k',
      output,
    ]);

    const probe = await probeMedia(output);
    expect(probe.formatName).toContain('webm');
    expect(probe.videoCodec).toBe('vp9');
    expect(probe.pixelFormat).toBe('yuv420p');
  });
});
