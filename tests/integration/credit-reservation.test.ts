import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import prisma from '@iss/db';
import {
  reserveCredits,
  settleCreditReservation,
  releaseCreditReservation,
  expireReservation,
  availableBalance,
} from '../../packages/billing/src/index.js';

const suffix = randomUUID();
let userId: string;

describe('credit reservation state machine', () => {
  beforeAll(async () => {
    const user = await prisma.user.create({ data: { email: `resv-${suffix}@example.test` } });
    userId = user.id;
    // Seed a starting balance so the reservation flows have funds to act on.
    await prisma.creditLedger.create({
      data: { userId, delta: 100, balanceAfter: 100, reason: 'GRANT', reference: `seed-${suffix}` },
    });
  });

  afterAll(async () => {
    // CreditLedger and CreditReservation rows are immutable/append-only via
    // database triggers and foreign keys; leave fixture principals in the
    // isolated test database rather than attempting destructive deletes.
  });

  it('reserves once and settles without a second balance debit', async () => {
    const ref = `resv-settle-${suffix}`;
    const start = await availableBalance(userId);

    const reserved = await reserveCredits(userId, 10, ref);
    expect(reserved.status).toBe('PENDING');
    expect(await availableBalance(userId)).toBe(start - 10);

    // Idempotent: a duplicate reserve does not change balance.
    const again = await reserveCredits(userId, 10, ref);
    expect(again.id).toBe(reserved.id);
    expect(again.status).toBe('PENDING');
    expect(await availableBalance(userId)).toBe(start - 10);

    const settled = await settleCreditReservation(userId, 10, ref);
    expect(settled.status).toBe('SETTLED');
    // Settle converts the reservation to a spend WITHOUT another balance debit.
    expect(await availableBalance(userId)).toBe(start - 10);

    // Idempotent settle is a no-op.
    const reSettle = await settleCreditReservation(userId, 10, ref);
    expect(reSettle.status).toBe('SETTLED');
    expect(await availableBalance(userId)).toBe(start - 10);

    // Settling again after settle is rejected (no release-after-settle).
    const released = await releaseCreditReservation(userId, 10, ref);
    expect(released.status).toBe('SETTLED');
    expect(await availableBalance(userId)).toBe(start - 10);
  });

  it('releases a pending reservation exactly once and refunds the funds', async () => {
    const ref = `resv-release-${suffix}`;
    const start = await availableBalance(userId);

    await reserveCredits(userId, 7, ref);
    expect(await availableBalance(userId)).toBe(start - 7);

    const released = await releaseCreditReservation(userId, 7, ref);
    expect(released.status).toBe('RELEASED');
    expect(await availableBalance(userId)).toBe(start);

    // Idempotent release: no double refund.
    const again = await releaseCreditReservation(userId, 7, ref);
    expect(again.status).toBe('RELEASED');
    expect(await availableBalance(userId)).toBe(start);
  });

  it('expires a pending reservation and refunds it', async () => {
    const ref = `resv-expire-${suffix}`;
    const start = await availableBalance(userId);
    await reserveCredits(userId, 4, ref);
    expect(await availableBalance(userId)).toBe(start - 4);
    const expired = await expireReservation(userId, ref);
    expect(expired.status).toBe('EXPIRED');
    expect(await availableBalance(userId)).toBe(start);
  });

  it('rejects settle/release on a missing reservation', async () => {
    await expect(settleCreditReservation(userId, 1, `missing-${suffix}`)).rejects.toMatchObject({
      code: 'RESERVATION_NOT_FOUND',
    });
  });

  it('refuses to overspend during reserve', async () => {
    const broke = await prisma.user.create({ data: { email: `broke-${suffix}@example.test` } });
    try {
      await expect(reserveCredits(broke.id, 1000, `big-${suffix}`)).rejects.toMatchObject({
        code: 'INSUFFICIENT_CREDITS',
      });
    } finally {
      await prisma.user.delete({ where: { id: broke.id } });
    }
  });
});
