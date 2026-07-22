import { execa } from 'execa';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  asset: { findUnique: vi.fn() },
  job: { update: vi.fn() },
  queueEvent: { create: vi.fn() },
}));
const reserveCredits = vi.hoisted(() => vi.fn());
const releaseCreditReservation = vi.hoisted(() => vi.fn());
const settleCreditReservation = vi.hoisted(() => vi.fn());
const finalizeAsset = vi.hoisted(() => vi.fn());
const runCancellableVideoEngine = vi.hoisted(() => vi.fn());
const extractFrameAt = vi.hoisted(() => vi.fn());

// Storage is mocked as a black box. Every getObject/headObject call returns
// the source video bytes so the worker's checksum/size gates pass without
// standing up an S3 replacement.
const sourceBytes: { current: Buffer | null } = { current: null };
const getObject = vi.hoisted(() => vi.fn(async () => ({
  Body: { transformToByteArray: async () => sourceBytes.current! },
})));
const headObject = vi.hoisted(() => vi.fn(async () => ({
  exists: true,
  size: sourceBytes.current ? sourceBytes.current.length : 0,
})));
const putObject = vi.hoisted(() => vi.fn(async () => undefined));

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/observability', () => ({ default: { warn: vi.fn() } }));
vi.mock('@iss/storage', () => ({
  getObject,
  headObject,
  putObject,
  sha256: vi.fn().mockImplementation((buf: Buffer) => `sha256:${buf.toString('hex').slice(0, 12)}`),
  bucketForAssetStorageKey: () => 'assets',
  promoteObject: vi.fn(),
  storageKey: (prefix: string, id: string, extension: string) => `${prefix}/${id}.${extension}`,
}));
vi.mock('@iss/credits', () => ({
  reserveCredits,
  releaseCreditReservation,
  settleCreditReservation,
}));
vi.mock('@iss/media', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@iss/media')>();
  return {
    ...actual,
    probeMedia: vi.fn().mockResolvedValue({
      streams: [{ codec_type: 'video', width: 64, height: 64, color_space: 'bt709', color_transfer: 'bt709', color_primaries: 'bt709' }],
      width: 64,
      height: 64,
      durationMs: 200,
      hasAudio: false,
      formatName: 'mov,mp4,m4a,3gp,3g2,mj2',
      frameRate: { numerator: 10, denominator: 1 },
      bitRate: 1_200_000,
    }),
    extractFrameAt,
    validateMediaForWatermark: vi.fn().mockReturnValue({ ok: true }),
    estimateWatermarkCost: vi.fn().mockReturnValue({ reservation: 5 }),
    validateWatermarkOutput: vi.fn().mockReturnValue({ ok: true, metrics: { insideMaskChanged: true, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0, outputChecksumDiffers: true, blank: false, transparent: false, detectorConfidenceAfter: 0, audioPreserved: true } }),
    analyzeLocalizedPixelChange: vi.fn().mockReturnValue({ insideMaskChanged: true, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0 }),
  };
});
vi.mock('@iss/media/watermark/engine-client', () => ({
  WatermarkEngineClient: class { process = vi.fn() },
}));
vi.mock('../../applications/worker-media/src/processors/cancellation.js', () => ({
  isJobCancelled: vi.fn().mockResolvedValue(false),
  markCancelled: vi.fn(),
}));
vi.mock('../../applications/worker-media/src/processors/finalize-asset.js', () => ({
  checksumBuffer: vi.fn().mockImplementation((buf: Buffer) => `sha256:${buf.toString('hex').slice(0, 12)}`),
  finalizeAsset,
}));
vi.mock('../../applications/worker-media/src/processors/cleanup.js', () => ({
  cleanupTemp: vi.fn(),
  deletePartialOutput: vi.fn(),
  quarantineOutput: vi.fn(),
}));
vi.mock('../../applications/worker-media/src/processors/video-engine-process.js', () => ({
  runCancellableVideoEngine,
}));

import { runRemoveVisibleWatermark } from '../../applications/worker-media/src/processors/remove-visible-watermark';

let sampleVideo: Buffer | null = null;
let sampleFrame: Buffer | null = null;
async function loadSampleVideo(): Promise<Buffer> {
  if (sampleVideo) return sampleVideo;
  const dir = await mkdtemp(join(tmpdir(), 'watermark-video-lineage-fixture-'));
  const videoPath = join(dir, 'source.mp4');
  const framePath = join(dir, 'frame.png');
  await execa('ffmpeg', [
    '-y', '-f', 'lavfi', '-i', 'testsrc2=size=64x64:rate=10',
    '-t', '0.2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', videoPath,
  ]);
  await execa('ffmpeg', ['-y', '-i', videoPath, '-ss', '0', '-frames:v', '1', '-update', '1', framePath]);
  sampleVideo = await readFile(videoPath);
  sampleFrame = await readFile(framePath);
  await rm(dir, { recursive: true, force: true });
  return sampleVideo;
}
async function loadSampleFrame(): Promise<Buffer> {
  if (!sampleFrame) await loadSampleVideo();
  return sampleFrame!;
}

describe('watermark video worker lineage for @pilio/gemini-watermark-remover@1.0.31', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    sourceBytes.current = await loadSampleVideo();
    prisma.asset.findUnique.mockResolvedValue({
      projectId: 'project-1',
      storageKey: 'projects/project-1/assets/source.mp4',
      mimeType: 'video/mp4',
      checksum: 'source-checksum',
      deletedAt: null,
    });
    prisma.job.update.mockResolvedValue({});
    prisma.queueEvent.create.mockResolvedValue({});
    reserveCredits.mockResolvedValue({ id: 'reservation-1', status: 'PENDING', amount: 5 });
    releaseCreditReservation.mockResolvedValue({ id: 'reservation-1', status: 'RELEASED', amount: 5 });
    settleCreditReservation.mockResolvedValue(undefined);
    finalizeAsset.mockResolvedValue('asset-output-1');
    extractFrameAt.mockImplementation(async (_input: string, output: string) => {
      await writeFile(output, await loadSampleFrame());
    });
  });

  it('persists the actual denoise backend, cleanup controls, and engine duration in the audit trail and asset lineage', async () => {
    runCancellableVideoEngine.mockImplementation(async ({ outputPath }: { outputPath: string }) => {
      const bytes = await loadSampleVideo();
      await writeFile(outputPath, bytes);
      return {
        mimeType: 'video/mp4',
        applied: true,
        skipReason: null,
        confidence: null,
        position: { x: 1184, y: 624, w: 96, h: 96 },
        meta: {
          status: 'completed',
          position: { x: 1184, y: 624, width: 96, height: 96 },
          actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
          actualControls: {
            alphaProfile: 'adaptive',
            watermarkAnchor: 'right-bottom-192',
            canvasProfile: { width: 2816, height: 1536, family: 'gemini-veo3-1280p' },
          },
        },
        actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
        actualControls: {
          alphaProfile: 'adaptive',
          watermarkAnchor: 'right-bottom-192',
          canvasProfile: { width: 2816, height: 1536, family: 'gemini-veo3-1280p' },
        },
        durationMs: 8_421,
      };
    });

    const dir = await mkdtemp(join(tmpdir(), 'watermark-video-lineage-'));
    try {
      await runRemoveVisibleWatermark({
        jobId: 'job-1',
        projectId: 'project-1',
        record: {
          input: {
            operation: 'remove_visible_watermark',
            inputAssetId: 'asset-1',
            inputKind: 'video',
            maskMode: 'auto',
            qualityMode: 'fast',
            preserveAudio: false,
            attestation: { accepted: true, policyVersion: 'watermark-v1', acceptedAt: new Date().toISOString(), clientIpHash: 'a'.repeat(64) },
          },
          project: { ownerId: 'user-1', workspaceId: null },
          createdAt: new Date(),
        },
      } as never, dir);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }

    const audit = prisma.queueEvent.create.mock.calls.map(([args]) => args.data);
    const actualEvent = audit.find((entry) => entry.kind === 'watermark.engine.actual');
    expect(actualEvent).toBeDefined();
    expect(actualEvent?.message).toMatch(/upstream video engine reported actual cleanup controls/);
    expect(actualEvent?.meta).toMatchObject({
      actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
      engineDurationMs: 8_421,
    });
    expect((actualEvent?.meta as { actualControls: { watermarkAnchor: string } }).actualControls.watermarkAnchor).toBe('right-bottom-192');
    expect(runCancellableVideoEngine).toHaveBeenCalledWith(expect.objectContaining({
      mimeType: 'video/mp4',
      videoBitrate: 1_200_000,
    }));

    expect(finalizeAsset).toHaveBeenCalledTimes(1);
    const finalizeArgs = finalizeAsset.mock.calls[0][0];
    expect(finalizeArgs.parameters).toMatchObject({
      engine: '@pilio/gemini-watermark-remover',
      engineVersion: '1.0.31',
      inputKind: 'video',
      denoiseBackend: 'allenk-fdncnn-browser-spike',
      actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
      actualControls: { watermarkAnchor: 'right-bottom-192' },
      engineDurationMs: 8_421,
    });
    expect(finalizeArgs.metrics.result).toMatchObject({
      actualDenoiseBackend: 'allenk-fdncnn-browser-spike',
      actualControls: { watermarkAnchor: 'right-bottom-192' },
      engineDurationMs: 8_421,
    });
  });

  it('fails the job, releases the reservation, and does not finalize when the engine does not attest to removal', async () => {
    runCancellableVideoEngine.mockRejectedValueOnce(
      Object.assign(new Error('No supported Gemini visible watermark was confidently detected in this video.'), { code: 'WATERMARK_NOT_DETECTED' }),
    );

    const dir = await mkdtemp(join(tmpdir(), 'watermark-video-lineage-'));
    try {
      await expect(runRemoveVisibleWatermark({
        jobId: 'job-2',
        projectId: 'project-1',
        record: {
          input: {
            operation: 'remove_visible_watermark',
            inputAssetId: 'asset-1',
            inputKind: 'video',
            maskMode: 'auto',
            qualityMode: 'fast',
            preserveAudio: false,
            attestation: { accepted: true, policyVersion: 'watermark-v1', acceptedAt: new Date().toISOString(), clientIpHash: 'a'.repeat(64) },
          },
          project: { ownerId: 'user-1', workspaceId: null },
          createdAt: new Date(),
        },
      } as never, dir)).rejects.toMatchObject({ code: 'WATERMARK_NOT_DETECTED' });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }

    const reservedAmount = reserveCredits.mock.calls[0]?.[1];
    expect(reservedAmount).toBeGreaterThan(0);
    expect(releaseCreditReservation).toHaveBeenCalledWith('user-1', reservedAmount, 'watermark:job-2');
    expect(finalizeAsset).not.toHaveBeenCalled();
    const audit = prisma.queueEvent.create.mock.calls.map(([args]) => args.data);
    expect(audit.some((entry) => entry?.kind === 'watermark.failed')).toBe(true);
  });
});
