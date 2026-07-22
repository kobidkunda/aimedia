import prisma from '@iss/db';
import type { Prisma, PrismaClient } from '@prisma/client';

export * from './payment-webhooks.js';

export type LedgerReason =
  | 'PURCHASE'
  | 'SPEND'
  | 'REFUND'
  | 'ADJUSTMENT'
  | 'EXPIRY'
  | 'GRANT'
  | 'RESERVATION'
  | 'RELEASE'
  | 'PAYOUT'
  | 'BONUS'
  | 'TRIAL';

const DEBIT_REASONS: ReadonlySet<LedgerReason> = new Set([
  'SPEND',
  'RESERVATION',
  'PAYOUT',
  'ADJUSTMENT',
]);

/**
 * Returns the authoritative current balance by reading the latest ledger row.
 * The ledger is the system of record; callers must always go through it.
 */
export async function currentBalance(
  userId: string,
  client: PrismaClient | Prisma.TransactionClient = prisma,
): Promise<number> {
  const latest = await client.creditLedger.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: { balanceAfter: true },
  });

  return latest?.balanceAfter ?? 0;
}

async function existingLedgerEntry(
  userId: string,
  reason: LedgerReason,
  reference: string,
  client: PrismaClient | Prisma.TransactionClient,
) {
  return client.creditLedger.findFirst({
    where: { userId, reason, reference },
    orderBy: { createdAt: 'desc' },
  });
}

function assertNonNegativeAmount(amount: number, label: string) {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(`${label} must be a positive number`);
  }
}

/**
 * Records a debit (spend, reservation, payout, negative adjustment) atomically,
 * failing when the balance would go negative. Never updates balances without a
 * ledger row inside the same transaction.
 */
export async function debit(
  userId: string,
  amount: number,
  reason: LedgerReason,
  reference?: string,
  metadata: Record<string, unknown> = {},
) {
  assertNonNegativeAmount(amount, reason);
  if (!DEBIT_REASONS.has(reason)) {
    throw new Error(`reason ${reason} is not a debit reason`);
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    if (reference) {
      const existing = await existingLedgerEntry(userId, reason, reference, tx);
      if (existing) return existing;
    }

    const balance = await currentBalance(userId, tx);
    if (balance < amount) {
      throw Object.assign(new Error('insufficient credits'), { code: 'INSUFFICIENT_CREDITS' });
    }

    return tx.creditLedger.create({
      data: {
        userId,
        delta: -amount,
        balanceAfter: balance - amount,
        reason,
        reference: reference ?? null,
        metadata: metadata as Prisma.InputJsonValue,
      },
    });
  });
}

/**
 * Records a credit (purchase, refund, grant, bonus, trial, positive adjustment)
 * atomically, idempotent on the reference when provided.
 */
export async function credit(
  userId: string,
  amount: number,
  reason: LedgerReason,
  reference?: string,
  metadata: Record<string, unknown> = {},
) {
  assertNonNegativeAmount(amount, reason);
  if (DEBIT_REASONS.has(reason)) {
    throw new Error(`reason ${reason} must be recorded via debit()`);
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    if (reference) {
      const existing = await existingLedgerEntry(userId, reason, reference, tx);
      if (existing) return existing;
    }

    const balance = await currentBalance(userId, tx);

    return tx.creditLedger.create({
      data: {
        userId,
        delta: amount,
        balanceAfter: balance + amount,
        reason,
        reference: reference ?? null,
        metadata: metadata as Prisma.InputJsonValue,
      },
    });
  });
}

export async function reserveSpend(userId: string, amount: number, reference: string) {
  return debit(userId, amount, 'RESERVATION', reference, { kind: 'generation_reserve' });
}

export async function releaseReservation(userId: string, amount: number, reference: string) {
  return credit(userId, amount, 'RELEASE', reference, { kind: 'generation_release' });
}

export async function settleReservation(userId: string, amount: number, reference: string) {
  return debit(userId, amount, 'SPEND', reference, { kind: 'generation_settle' });
}

export async function refundSpend(userId: string, amount: number, reference?: string) {
  return credit(userId, amount, 'REFUND', reference);
}

export async function getCreditBalance(userId: string): Promise<number> {
  return currentBalance(userId);
}

/**
 * Returns true when the user has at least `amount` credits available,
 * accounting for the optional grace limit from configuration.
 */
export async function hasBalance(userId: string, amount: number, graceLimit = 0): Promise<boolean> {
  const balance = await currentBalance(userId);
  return balance + graceLimit >= amount;
}

/**
 * Credit reservation state machine.
 *
 * The legacy `reserveSpend`/`settleReservation`/`releaseReservation` helpers in
 * this file double-debited the ledger (reserve then settle each wrote a SPEND).
 * The functions in `./reservations.js` are the authoritative implementation: a
 * reservation lowers the available balance exactly once, settle converts the
 * reservation into a spend without a second debit, and release refunds a single
 * time. New call sites must use the reservations module.
 */
export {
  reserveCredits,
  settleReservation as settleCreditReservation,
  releaseReservation as releaseCreditReservation,
  expireReservation,
  expireStaleReservations,
  availableBalance,
} from './reservations.js';
export type { ReservationState } from './reservations.js';
