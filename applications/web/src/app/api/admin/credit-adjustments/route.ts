import { NextResponse } from 'next/server';
import type { CreditLedger } from '@prisma/client';

import prisma from '@iss/db';
import { actorIdFrom, resolveAdminUser } from '../../../../lib/api-auth';

const ALLOWED_REASONS = new Set(['GRANT', 'ADJUSTMENT', 'REFUND', 'EXPIRY']);

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function requiredInt(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) !== 0 ? Number(value) : undefined;
}

export async function GET(request: Request) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;
    const url = new URL(request.url);
    const userId = requiredString(url.searchParams.get('userId'));

    const adjustments = await prisma.creditLedger.findMany({
      ...(userId ? { where: { userId } } : {}),
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({
      adjustments: adjustments.map((entry: CreditLedger) => ({
        id: entry.id,
        userId: entry.userId,
        delta: entry.delta,
        balanceAfter: entry.balanceAfter,
        reason: entry.reason,
        reference: entry.reference,
        createdAt: entry.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error('credit_adjustments_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load credit adjustments.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const actorId = requiredString(body.actorId);
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;
    const userId = requiredString(body.userId);
    const delta = requiredInt(body.delta);
    const reason = requiredString(body.reason)?.toUpperCase();
    const note = requiredString(body.note);

    if (!userId || !delta || !reason || !note || note.length < 4 || !ALLOWED_REASONS.has(reason)) {
      return NextResponse.json({ error: 'userId, a non-zero credit amount, a valid reason, and an audit note of at least 4 characters are required.' }, { status: 400 });
    }

    const resolvedActorId = actorIdFrom(admin, actorId);

    const adjustment = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`credit-adjustment:${userId}`}, 0))`;
      const latest = await tx.creditLedger.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 1,
      });
      const balanceAfter = (latest[0]?.balanceAfter ?? 0) + delta;

      if (balanceAfter < 0) {
        throw Object.assign(new Error('Credit adjustment would make the balance negative.'), { status: 409 });
      }

      const ledger = await tx.creditLedger.create({
        data: {
          userId,
          delta,
          balanceAfter,
          reason: reason as never,
          reference: `admin:${resolvedActorId}`,
          metadata: { note: note ?? null },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: resolvedActorId,
          action: 'credit.adjust',
          entityType: 'User',
          entityId: userId,
          metadata: {
            ledgerId: ledger?.id ?? null,
            delta,
            balanceAfter,
            reason,
            note: note ?? null,
          },
        },
      });

      return ledger;
    });

    return NextResponse.json({ adjustment }, { status: 201 });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'status' in error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : 'Credit adjustment failed.' }, { status: Number((error as { status: number }).status) });
    }
    console.error('credit_adjustment_failed', { error });
    return NextResponse.json({ error: 'Unable to adjust credits.' }, { status: 500 });
  }
}
