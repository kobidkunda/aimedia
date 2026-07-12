import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { CreditLedger } from '@prisma/client';

import { getCreditBalance } from '@iss/billing';
import prisma from '@iss/db';

function getUserId(request: Request | NextRequest): string | undefined {
  const url = 'nextUrl' in request && request.nextUrl ? request.nextUrl : new URL(request.url);
  const userId = url.searchParams.get('userId')?.trim();

  return userId || undefined;
}

export async function GET(request: Request | NextRequest) {
  try {
    const userId = getUserId(request);

    if (!userId) {
      return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
    }

    const [balance, ledger] = await Promise.all([
      getCreditBalance(userId),
      prisma.creditLedger.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      balance,
      ledger: ledger.map((entry: CreditLedger) => ({
        id: entry.id,
        delta: entry.delta,
        balanceAfter: entry.balanceAfter,
        reason: entry.reason,
        reference: entry.reference,
        createdAt: entry.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('credits_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load credits.' }, { status: 500 });
  }
}
