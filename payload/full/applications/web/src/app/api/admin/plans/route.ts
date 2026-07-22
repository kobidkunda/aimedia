import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { actorIdFrom, resolveAdminUser } from '../../../../lib/api-auth';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseInt(value: unknown, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return fallback;
  return n;
}

function planCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9_-]+/g, '_').slice(0, 64);
}

function serialize(plan: {
  id: string;
  code: string;
  name: string;
  monthlyCredits: number;
  priceMinor: number;
  currency: string;
  active: boolean;
  annualCredits: number;
  annualPriceMinor: number;
  includedStorageBytes: number;
  maxProjects: number;
  maxExports: number;
  teamSeats: number;
  trialDays: number;
  position: number;
}) {
  return {
    id: plan.id,
    code: plan.code,
    name: plan.name,
    monthlyCredits: plan.monthlyCredits,
    priceMinor: plan.priceMinor,
    currency: plan.currency,
    active: plan.active,
    annualCredits: plan.annualCredits,
    annualPriceMinor: plan.annualPriceMinor,
    includedStorageBytes: plan.includedStorageBytes,
    maxProjects: plan.maxProjects,
    maxExports: plan.maxExports,
    teamSeats: plan.teamSeats,
    trialDays: plan.trialDays,
    position: plan.position,
  };
}

export async function GET(request: Request) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;
    const plans = await prisma.subscriptionPlan.findMany({
      orderBy: [{ position: 'asc' }, { name: 'asc' }],
    });
    return NextResponse.json({ plans: plans.map(serialize) });
  } catch (error) {
    console.error('admin_plans_list_failed', { error });
    return NextResponse.json({ error: 'Unable to load plans.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const code = requiredString(body.code);
    const name = requiredString(body.name);
    const currency = (requiredString(body.currency) ?? 'INR').toUpperCase();
    const monthlyCredits = parseInt(body.monthlyCredits, 0, 0, 1_000_000_000);
    const priceMinor = parseInt(body.priceMinor, 0, 0, Number.MAX_SAFE_INTEGER);
    const annualCredits = parseInt(body.annualCredits, monthlyCredits, 0, 1_000_000_000);
    const annualPriceMinor = parseInt(body.annualPriceMinor, priceMinor, 0, Number.MAX_SAFE_INTEGER);
    const trialDays = parseInt(body.trialDays, 0, 0, 365);
    const teamSeats = parseInt(body.teamSeats, 1, 1, 1000);
    const position = parseInt(body.position, 0, 0, 1000);
    const active = body.active !== false;
    const reason = requiredString(body.reason);

    if (!code || !name) {
      return NextResponse.json({ error: 'Plan code and name are required.' }, { status: 400 });
    }
    if (!reason || reason.length < 4) {
      return NextResponse.json({ error: 'An audit reason of at least 4 characters is required.' }, { status: 400 });
    }

    const normalizedCode = planCode(code);
    if (normalizedCode.length < 2) {
      return NextResponse.json({ error: 'Plan code must contain at least 2 letters or digits.' }, { status: 400 });
    }

    const created = await prisma.$transaction(async (tx) => {
      const existing = await tx.subscriptionPlan.findUnique({ where: { code: normalizedCode } });
      if (existing) {
        throw Object.assign(new Error(`Plan with code "${normalizedCode}" already exists.`), { status: 409 });
      }
      const plan = await tx.subscriptionPlan.create({
        data: {
          code: normalizedCode,
          name,
          currency,
          monthlyCredits,
          priceMinor,
          annualCredits,
          annualPriceMinor,
          trialDays,
          teamSeats,
          position,
          active,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin),
          action: 'plan.create',
          entityType: 'SubscriptionPlan',
          entityId: plan.id,
          metadata: { code: plan.code, name: plan.name, monthlyCredits, priceMinor, currency, reason },
        },
      });
      return plan;
    });

    return NextResponse.json({ plan: serialize(created) }, { status: 201 });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'status' in error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Unable to create plan.' },
        { status: Number((error as { status: number }).status) },
      );
    }
    console.error('admin_plan_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create plan.' }, { status: 500 });
  }
}
