import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function requiredPositiveInt(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

function serializeLedger(entry: {
  id: string;
  userId: string;
  delta: number;
  balanceAfter: number;
  reason: string;
  reference: string | null;
  metadata: unknown;
  createdAt: Date;
}) {
  return {
    id: entry.id,
    userId: entry.userId,
    delta: entry.delta,
    balanceAfter: entry.balanceAfter,
    reason: entry.reason,
    reference: entry.reference,
    metadata: entry.metadata,
    createdAt: entry.createdAt.toISOString(),
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const userId = requiredString(body.userId);
    const gateway = requiredString(body.gateway);
    const eventId = requiredString(body.eventId);
    const credits = requiredPositiveInt(body.credits);
    const amountMinor = requiredPositiveInt(body.amountMinor);
    const currency = requiredString(body.currency)?.toUpperCase();

    if (!userId || !gateway || !eventId || !credits || !amountMinor || !currency) {
      return NextResponse.json(
        { error: 'userId, gateway, eventId, credits, amountMinor, and currency are required.' },
        { status: 400 },
      );
    }

    const reference = `${gateway}:${eventId}`;
    const existing = await prisma.creditLedger.findFirst({
      where: { userId, reason: 'PURCHASE', reference },
    });

    if (existing) {
      return NextResponse.json({ idempotent: true, ledger: serializeLedger(existing) });
    }

    const ledger = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const latest = await tx.creditLedger.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 1,
      });
      const balanceAfter = (latest[0]?.balanceAfter ?? 0) + credits;

      return tx.creditLedger.create({
        data: {
          userId,
          delta: credits,
          balanceAfter,
          reason: 'PURCHASE',
          reference,
          metadata: { gateway, eventId, amountMinor, currency },
        },
      });
    });

    return NextResponse.json({ idempotent: false, ledger: serializeLedger(ledger) }, { status: 201 });
  } catch (error) {
    console.error('payment_event_failed', { error });
    return NextResponse.json({ error: 'Unable to process payment event.' }, { status: 500 });
  }
}
