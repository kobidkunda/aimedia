import prisma from '@iss/db';
import type { Prisma } from '@prisma/client';

type LedgerReason = 'PURCHASE' | 'SPEND' | 'REFUND' | 'ADJUSTMENT' | 'EXPIRY' | 'GRANT';
type BillingClient = typeof prisma | Prisma.TransactionClient;

async function currentBalance(userId: string, client: BillingClient = prisma): Promise<number> {
  const latest = await client.creditLedger.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return latest?.balanceAfter ?? 0;
}

async function existingLedgerEntry(
  userId: string,
  reason: LedgerReason,
  reference?: string,
  client: BillingClient = prisma,
) {
  if (!reference) {
    return null;
  }

  return client.creditLedger.findFirst({
    where: { userId, reason, reference },
    orderBy: { createdAt: 'desc' },
  });
}

export async function reserveSpend(userId: string, amount: number, reference?: string) {
  if (amount <= 0) {
    throw new Error('amount must be positive');
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const existing = await existingLedgerEntry(userId, 'SPEND', reference, tx);
    if (existing) {
      return existing;
    }

    const balance = await currentBalance(userId, tx);
    if (balance < amount) {
      throw new Error('insufficient credits');
    }

    return tx.creditLedger.create({
      data: {
        userId,
        delta: -amount,
        balanceAfter: balance - amount,
        reason: 'SPEND',
        reference: reference ?? null,
      },
    });
  });
}

export async function refundSpend(userId: string, amount: number, reference?: string) {
  if (amount <= 0) {
    throw new Error('amount must be positive');
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const existing = await existingLedgerEntry(userId, 'REFUND', reference, tx);
    if (existing) {
      return existing;
    }

    const balance = await currentBalance(userId, tx);

    return tx.creditLedger.create({
      data: {
        userId,
        delta: amount,
        balanceAfter: balance + amount,
        reason: 'REFUND',
        reference: reference ?? null,
      },
    });
  });
}

export async function getCreditBalance(userId: string): Promise<number> {
  return currentBalance(userId);
}
