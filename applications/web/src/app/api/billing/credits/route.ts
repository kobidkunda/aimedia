import { NextResponse } from 'next/server';
import type { CreditLedger } from '@prisma/client';

import { getCreditBalance } from '@iss/billing';
import prisma from '@iss/db';
import { apiScopedError, requireScopedCapability, resolveApiUser } from '../../../../lib/api-auth';

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;
    const workspaceId = new URL(request.url).searchParams.get('workspaceId')?.trim();
    if (!workspaceId) return NextResponse.json({ error: 'workspaceId is required.' }, { status: 400 });
    await requireScopedCapability(user.id, workspaceId, 'billing.read');

    const [balance, ledger] = await Promise.all([
      getCreditBalance(user.id),
      prisma.creditLedger.findMany({
        where: { userId: user.id },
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
    return apiScopedError(error, 'Unable to load credits.');
  }
}
