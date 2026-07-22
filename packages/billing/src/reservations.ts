import prisma from '@iss/db';
import type { Prisma, PrismaClient } from '@prisma/client';

/**
 * Credit reservation state machine.
 *
 * A reservation moves through a single lifecycle and only ever touches the
 * available balance once:
 *
 *   PENDING  -> (capture)  SETTLED   (funds become spent, no second debit)
 *   PENDING  -> (release)  RELEASED  (funds returned once)
 *   PENDING  -> (expire)   EXPIRED   (funds returned, treated like release)
 *
 * The ledger is the system of record. Reserve creates one RESERVATION ledger
 * row that lowers available balance. Settle converts that reservation into a
 * SPEND ledger row WITHOUT another balance reduction. Release writes one
 * RELEASE ledger row that restores the balance. Every transition is idempotent
 * on the reservation id and guarded by a PostgreSQL advisory lock so concurrent
 * workers cannot double-spend or double-refund.
 */

type Tx = PrismaClient | Prisma.TransactionClient;

export type ReservationState = 'PENDING' | 'SETTLED' | 'RELEASED' | 'EXPIRED';

function assertAmount(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(amount)) {
    throw new Error('reservation amount must be a positive integer');
  }
}

function assertReference(reference: string) {
  if (typeof reference !== 'string' || reference.length === 0) {
    throw new Error('reservation reference is required');
  }
}

async function latestBalance(userId: string, client: Tx): Promise<number> {
  const row = await client.creditLedger.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: { balanceAfter: true },
  });
  return row?.balanceAfter ?? 0;
}

function scopeKey(userId: string): string {
  return `credit-reservation:${userId}`;
}

/**
 * Reserves `amount` credits for a job. Idempotent: re-calling with the same
 * reference returns the existing reservation and never creates a second ledger
 * debit. Throws INSUFFICIENT_CREDITS when the balance cannot cover the reserve.
 */
export async function reserveCredits(
  userId: string,
  amount: number,
  reference: string,
  options: { jobId?: string; workspaceId?: string | null; expiresInMs?: number } = {},
): Promise<{ id: string; status: ReservationState; amount: number }> {
  assertAmount(amount);
  assertReference(reference);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${scopeKey(userId)}, 0))`;

    const existing = await tx.creditReservation.findUnique({ where: { idempotencyKey: reference } });
    if (existing) {
      return { id: existing.id, status: existing.status as ReservationState, amount: existing.amount };
    }

    const balance = await latestBalance(userId, tx);
    if (balance < amount) {
      throw Object.assign(new Error('insufficient credits'), { code: 'INSUFFICIENT_CREDITS' });
    }

    const reservation = await tx.creditReservation.create({
      data: {
        userId,
        jobId: options.jobId ?? null,
        amount,
        idempotencyKey: reference,
        status: 'PENDING',
        expiresAt: new Date(Date.now() + (options.expiresInMs ?? 1000 * 60 * 60 * 24)),
      },
    });

    const balanceAfter = balance - amount;
    await tx.creditLedger.create({
      data: {
        userId,
        workspaceId: options.workspaceId ?? null,
        delta: -amount,
        balanceAfter,
        reason: 'RESERVATION',
        reference,
        reservationId: reservation.id,
        metadata: { kind: 'credit_reservation', state: 'PENDING' },
      },
    });

    return { id: reservation.id, status: 'PENDING' as ReservationState, amount };
  });
}

/**
 * Settles a PENDING reservation: marks it SETTLED and writes a SPEND ledger row
 * that records the spend against the previously reserved funds WITHOUT a second
 * balance reduction. Idempotent: a SETTLED reservation is a no-op. Rejecting a
 * settle on a non-pending reservation prevents settle-after-release bugs.
 */
export async function settleReservation(
  userId: string,
  amount: number,
  reference: string,
): Promise<{ id: string; status: ReservationState; amount: number }> {
  assertAmount(amount);
  assertReference(reference);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${scopeKey(userId)}, 0))`;

    const reservation = await tx.creditReservation.findUnique({ where: { idempotencyKey: reference } });
    if (!reservation) {
      throw Object.assign(new Error('reservation not found'), { code: 'RESERVATION_NOT_FOUND' });
    }
    if (reservation.userId !== userId) {
      throw Object.assign(new Error('reservation belongs to another user'), { code: 'FORBIDDEN' });
    }
    if (reservation.status === 'SETTLED') {
      return { id: reservation.id, status: 'SETTLED' as ReservationState, amount: reservation.amount };
    }
    if (reservation.status !== 'PENDING') {
      throw Object.assign(new Error(`cannot settle reservation in ${reservation.status} state`), {
        code: 'INVALID_RESERVATION_STATE',
      });
    }

    const balance = await latestBalance(userId, tx);
    await tx.creditReservation.update({
      where: { id: reservation.id },
      data: { status: 'SETTLED', capturedAt: new Date() },
    });
    await tx.creditLedger.create({
      data: {
        userId,
        delta: 0,
        balanceAfter: balance,
        reason: 'SPEND',
        reference,
        reservationId: reservation.id,
        metadata: { kind: 'credit_settle', state: 'SETTLED' },
      },
    });

    return { id: reservation.id, status: 'SETTLED' as ReservationState, amount: reservation.amount };
  });
}

/**
 * Releases a PENDING reservation, refunding the reserved funds exactly once.
 * Idempotent: a RELEASED/EXPIRED/SETTLED reservation is a no-op for refunds.
 */
export async function releaseReservation(
  userId: string,
  amount: number,
  reference: string,
): Promise<{ id: string; status: ReservationState; amount: number }> {
  assertAmount(amount);
  assertReference(reference);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${scopeKey(userId)}, 0))`;

    const reservation = await tx.creditReservation.findUnique({ where: { idempotencyKey: reference } });
    if (!reservation) {
      throw Object.assign(new Error('reservation not found'), { code: 'RESERVATION_NOT_FOUND' });
    }
    if (reservation.userId !== userId) {
      throw Object.assign(new Error('reservation belongs to another user'), { code: 'FORBIDDEN' });
    }
    if (reservation.status !== 'PENDING') {
      return { id: reservation.id, status: reservation.status as ReservationState, amount: reservation.amount };
    }

    const balance = await latestBalance(userId, tx);
    await tx.creditReservation.update({
      where: { id: reservation.id },
      data: { status: 'RELEASED', releasedAt: new Date() },
    });
    await tx.creditLedger.create({
      data: {
        userId,
        delta: amount,
        balanceAfter: balance + amount,
        reason: 'RELEASE',
        reference,
        reservationId: reservation.id,
        metadata: { kind: 'credit_release', state: 'RELEASED' },
      },
    });

    return { id: reservation.id, status: 'RELEASED' as ReservationState, amount: reservation.amount };
  });
}

/** Marks an expired PENDING reservation as EXPIRED and refunds it. */
export async function expireReservation(userId: string, reference: string): Promise<{ id: string; status: ReservationState }> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${scopeKey(userId)}, 0))`;
    const reservation = await tx.creditReservation.findUnique({ where: { idempotencyKey: reference } });
    if (!reservation) throw Object.assign(new Error('reservation not found'), { code: 'RESERVATION_NOT_FOUND' });
    if (reservation.status !== 'PENDING') {
      return { id: reservation.id, status: reservation.status as ReservationState };
    }
    const balance = await latestBalance(userId, tx);
    await tx.creditReservation.update({ where: { id: reservation.id }, data: { status: 'EXPIRED', releasedAt: new Date() } });
    await tx.creditLedger.create({
      data: {
        userId,
        delta: reservation.amount,
        balanceAfter: balance + reservation.amount,
        reason: 'RELEASE',
        reference,
        reservationId: reservation.id,
        metadata: { kind: 'credit_expire', state: 'EXPIRED' },
      },
    });
    return { id: reservation.id, status: 'EXPIRED' as ReservationState };
  });
}

/** Returns the live available balance (ledger is authoritative). */
export async function availableBalance(userId: string, client: Tx = prisma): Promise<number> {
  return latestBalance(userId, client);
}

/**
 * Finds PENDING reservations that have passed their expiry and releases them,
 * refunding the reserved funds once each. Safe to run on a schedule; each
 * release is guarded by the same advisory lock and idempotency rules.
 */
export async function expireStaleReservations(now: Date = new Date()): Promise<number> {
  const stale = await prisma.creditReservation.findMany({
    where: { status: 'PENDING', expiresAt: { lt: now } },
    take: 500,
  });
  let released = 0;
  for (const reservation of stale) {
    try {
      await expireReservation(reservation.userId, reservation.idempotencyKey);
      released += 1;
    } catch (err) {
      console.warn('failed to expire reservation', reservation.id, err);
    }
  }
  return released;
}

export const reservationCompat = {
  reserveSpend: reserveCredits,
  settleReservation,
  releaseReservation,
};
