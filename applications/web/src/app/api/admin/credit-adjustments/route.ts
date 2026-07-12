import { NextResponse } from 'next/server';
import type { CreditLedger } from '@prisma/client';

import prisma from '@iss/db';

const ALLOWED_REASONS = new Set(['GRANT', 'ADJUSTMENT', 'REFUND', 'EXPIRY']);

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function requiredInt(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) !== 0 ? Number(value) : undefined;
}

export async function GET(request: Request) {
  try {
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
    const userId = requiredString(body.userId);
    const delta = requiredInt(body.delta);
    const reason = requiredString(body.reason)?.toUpperCase();
    const note = requiredString(body.note);

    if (!actorId || !userId || !delta || !reason || !ALLOWED_REASONS.has(reason)) {
      return NextResponse.json({ error: 'actorId, userId, delta, and valid reason are required.' }, { status: 400 });
    }

    const latest = await prisma.creditLedger.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });
    const balanceAfter = (latest[0]?.balanceAfter ?? 0) + delta;

    if (balanceAfter < 0) {
      return NextResponse.json({ error: 'Credit adjustment would make the balance negative.' }, { status: 409 });
    }

    const adjustment = {
      userId,
      delta,
      balanceAfter,
      reason,
      reference: `admin:${actorId}`,
      metadata: { note: note ?? null },
    };

    await prisma.auditLog.create({
      data: {
        actorId,
        action: 'credit.adjust',
        entityType: 'User',
        entityId: userId,
        metadata: adjustment,
      },
    });

    return NextResponse.json({ adjustment }, { status: 201 });
  } catch (error) {
    console.error('credit_adjustment_failed', { error });
    return NextResponse.json({ error: 'Unable to adjust credits.' }, { status: 500 });
  }
}
