import { describe, it, expect } from 'vitest';
import {
  estimateWatermarkCost,
  validateMediaForWatermark,
  loadLimits,
  validateWatermarkOutput,
} from '@iss/media';
import {
  WatermarkRemovalJobInput,
  VisibleWatermarkAttestation,
  WATERMARK_POLICY_VERSION,
} from '@iss/contracts';
import { reserveCredits, settleCreditReservation as settleReservation, releaseCreditReservation as releaseReservation } from '@iss/credits';
import { prisma } from '@iss/db';
import { randomUUID } from 'node:crypto';

async function ensureUser(userId: string) {
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, email: `${userId}@example.test`, role: 'USER' },
  });
}

async function seedBalance(userId: string, amount: number) {
  await prisma.creditLedger.create({
    data: { userId, delta: amount, balanceAfter: amount, reason: 'GRANT', reference: `seed-${randomUUID()}` },
  });
}

describe('watermark pricing', () => {
  it('images: base + per-megapixel, high quality multiplies reservation', () => {
    const est = estimateWatermarkCost({ inputKind: 'image', qualityMode: 'fast', width: 1920, height: 1080 });
    expect(est.reservation).toBe(Math.ceil((2 + 2 * 2.0736) * 1.5));
    expect(est.estimated).toBe(Math.ceil(2 + 2 * 2.0736));
  });

  it('videos: base + per-second by resolution tier', () => {
    const est = estimateWatermarkCost({ inputKind: 'video', qualityMode: 'fast', width: 1920, height: 1080, durationSec: 10 });
    expect(est.estimated).toBe(Math.ceil(5 + 2 * 10));
    const est4k = estimateWatermarkCost({ inputKind: 'video', qualityMode: 'fast', width: 3840, height: 2160, durationSec: 10 });
    expect(est4k.estimated).toBe(Math.ceil(5 + 6 * 10));
  });

  it('reservation is always the high-quality ceiling', () => {
    const fast = estimateWatermarkCost({ inputKind: 'image', qualityMode: 'fast', width: 1920, height: 1080 });
    const high = estimateWatermarkCost({ inputKind: 'image', qualityMode: 'high', width: 1920, height: 1080 });
    expect(fast.reservation).toBe(high.reservation);
    expect(high.estimated).toBeGreaterThan(fast.estimated);
  });
});

describe('watermark input validation', () => {
  const limits = loadLimits();

  it('rejects oversized input', () => {
    const r = validateMediaForWatermark({ inputKind: 'image', width: 100, height: 100, bytes: limits.maxImageBytes + 1 }, limits);
    expect(r.ok).toBe(false);
    expect(r.errorCode).toBe('oversized_input');
  });

  it('rejects over-resolution', () => {
    const r = validateMediaForWatermark({ inputKind: 'image', width: 4000, height: 2000, bytes: 1000 }, limits);
    expect(r.ok).toBe(false);
    expect(r.errorCode).toBe('over_resolution');
  });

  it('rejects over-duration video', () => {
    const r = validateMediaForWatermark({ inputKind: 'video', width: 1280, height: 720, durationMs: (limits.maxVideoDurationSec + 1) * 1000, bytes: 1000 }, limits);
    expect(r.ok).toBe(false);
    expect(r.errorCode).toBe('over_duration');
  });

  it('accepts valid image', () => {
    const r = validateMediaForWatermark({ inputKind: 'image', width: 1920, height: 1080, bytes: 1000 }, limits);
    expect(r.ok).toBe(true);
  });

  it('accepts a portrait image that is within the total-pixel limit', () => {
    const r = validateMediaForWatermark({ inputKind: 'image', width: 1055, height: 1491, bytes: 1000 }, limits);
    expect(r.ok).toBe(true);
  });
});

describe('watermark output validation', () => {
  it('fails when output identical to input', () => {
    const r = validateWatermarkOutput(
      {
        inputKind: 'image', inputChecksum: 'a', outputChecksum: 'a',
        insideMaskChanged: false, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0,
        blank: false, transparent: false, detectorConfidenceAfter: 0.1,
      },
      0.65,
      { x: 0.8, y: 0.8, w: 0.15, h: 0.1 },
    );
    expect(r.ok).toBe(false);
    expect(r.errorCode).toBe('output_validation_failed');
  });

  it('fails when watermark still detectable', () => {
    const r = validateWatermarkOutput(
      {
        inputKind: 'image', inputChecksum: 'a', outputChecksum: 'b',
        insideMaskChanged: true, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0.01,
        blank: false, transparent: false, detectorConfidenceAfter: 0.9,
      },
      0.65,
      { x: 0.8, y: 0.8, w: 0.15, h: 0.1 },
    );
    expect(r.ok).toBe(false);
  });

  it('passes a real change localized to the mask', () => {
    const r = validateWatermarkOutput(
      {
        inputKind: 'image', inputChecksum: 'a', outputChecksum: 'b',
        insideMaskChanged: true, outsideMaskChanged: false, outsideMaskChangeMagnitude: 0.02,
        blank: false, transparent: false, detectorConfidenceAfter: 0.1,
      },
      0.65,
      { x: 0.8, y: 0.8, w: 0.15, h: 0.1 },
    );
    expect(r.ok).toBe(true);
  });
});

describe('watermark contract', () => {
  it('parses a valid removal job input', () => {
    const attestation: VisibleWatermarkAttestation = {
      accepted: true,
      policyVersion: WATERMARK_POLICY_VERSION,
      acceptedAt: new Date().toISOString(),
      clientIpHash: 'abcd'.repeat(16),
    };
    const parsed = WatermarkRemovalJobInput.parse({
      operation: 'remove_visible_watermark',
      inputAssetId: 'asset_1',
      inputKind: 'image',
      maskMode: 'auto',
      qualityMode: 'fast',
      preserveAudio: true,
      attestation,
    });
    expect(parsed.operation).toBe('remove_visible_watermark');
    expect(parsed.attestation.accepted).toBe(true);
  });

  it('rejects missing attestation', () => {
    const bad = {
      operation: 'remove_visible_watermark',
      inputAssetId: 'asset_1',
      inputKind: 'image',
      maskMode: 'auto',
      qualityMode: 'fast',
      preserveAudio: true,
    };
    expect(WatermarkRemovalJobInput.safeParse(bad).success).toBe(false);
  });
});

describe('credit reservations are idempotent', () => {
  const userId = `wm-test-${randomUUID()}`;
  const ref = `wm-test-${randomUUID()}`;

  it('reserve → settle → release transition', async () => {
    await ensureUser(userId);
    await seedBalance(userId, 100);
    const r1 = await reserveCredits(userId, 10, ref);
    expect(r1.status).toBe('PENDING');
    const r2 = await settleReservation(userId, 10, ref);
    expect(r2.status).toBe('SETTLED');
    // releasing after settle is a no-op (already settled)
    const r3 = await releaseReservation(userId, 10, ref);
    expect(r3.status).toBe('SETTLED');
  });

  it('re-reserving with same ref is idempotent', async () => {
    await ensureUser(userId);
    await seedBalance(userId, 100);
    const ref2 = `wm-test-${randomUUID()}`;
    const a = await reserveCredits(userId, 5, ref2);
    const b = await reserveCredits(userId, 5, ref2);
    expect(a.id).toBe(b.id);
    await releaseReservation(userId, 5, ref2);
  });

  it('releases a failed watermark reservation for the reserved amount', async () => {
    await ensureUser(userId);
    await seedBalance(userId, 100);
    const failedRef = `wm-test-${randomUUID()}`;
    await reserveCredits(userId, 7, failedRef);

    const released = await releaseReservation(userId, 7, failedRef);

    expect(released.status).toBe('RELEASED');
  });
});
