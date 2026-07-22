import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { actorIdFrom, resolveAdminUser } from '../../../../../lib/api-auth';

const STATUSES = new Set(['ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELED', 'EXPIRED']);

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function serializeSubscription(subscription: {
  id: string;
  userId: string;
  planCode: string;
  status: string;
  interval: string;
  currency: string;
  amountMinor: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  creditsPerPeriod: number;
  creditsGrantedAt: Date | null;
  trialEndsAt: Date | null;
  gateway: string | null;
  gatewaySubscriptionId: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: { email: string; name: string | null };
  plan: { code: string; name: string };
}) {
  return {
    ...subscription,
    currentPeriodStart: subscription.currentPeriodStart.toISOString(),
    currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
    creditsGrantedAt: subscription.creditsGrantedAt?.toISOString() ?? null,
    trialEndsAt: subscription.trialEndsAt?.toISOString() ?? null,
    createdAt: subscription.createdAt.toISOString(),
    updatedAt: subscription.updatedAt.toISOString(),
  };
}

export async function PUT(request: Request, context: { params: Promise<{ subscriptionId: string }> }) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const { subscriptionId } = await context.params;
    const planCode = optionalString(body.planCode);
    const status = optionalString(body.status)?.toUpperCase();
    const reason = optionalString(body.reason);
    const cancelAtPeriodEnd = typeof body.cancelAtPeriodEnd === 'boolean' ? body.cancelAtPeriodEnd : undefined;

    if (!reason || reason.length < 4) {
      return NextResponse.json({ error: 'A reason of at least 4 characters is required for the audit log.' }, { status: 400 });
    }
    if (!planCode && !status && cancelAtPeriodEnd === undefined) {
      return NextResponse.json({ error: 'Provide a plan, status, or cancellation setting to change.' }, { status: 400 });
    }
    if (status && !STATUSES.has(status)) {
      return NextResponse.json({ error: 'Invalid subscription status.' }, { status: 400 });
    }

    const current = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: { user: { select: { email: true, name: true } }, plan: { select: { code: true, name: true } } },
    });
    if (!current) return NextResponse.json({ error: 'Subscription not found.' }, { status: 404 });

    let targetPlan: { code: string; name: string; active: boolean; monthlyCredits: number; priceMinor: number; annualCredits: number; annualPriceMinor: number } | null = null;
    if (planCode && planCode !== current.planCode) {
      targetPlan = await prisma.subscriptionPlan.findUnique({ where: { code: planCode } });
      if (!targetPlan || !targetPlan.active) {
        return NextResponse.json({ error: 'Select an active subscription plan.' }, { status: 400 });
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const data: Record<string, unknown> = {};
      if (status) data.status = status;
      if (cancelAtPeriodEnd !== undefined) data.cancelAtPeriodEnd = cancelAtPeriodEnd;
      if (targetPlan) {
        const annual = current.interval.toLowerCase() === 'annual';
        data.planCode = targetPlan.code;
        data.creditsPerPeriod = annual ? targetPlan.annualCredits : targetPlan.monthlyCredits;
        data.amountMinor = annual ? targetPlan.annualPriceMinor : targetPlan.priceMinor;
      }

      const subscription = await tx.subscription.update({
        where: { id: subscriptionId },
        data,
        include: { user: { select: { email: true, name: true } }, plan: { select: { code: true, name: true } } },
      });
      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin),
          action: 'subscription.update',
          entityType: 'Subscription',
          entityId: subscriptionId,
          metadata: {
            reason,
            before: { planCode: current.planCode, status: current.status, cancelAtPeriodEnd: current.cancelAtPeriodEnd },
            after: { planCode: subscription.planCode, status: subscription.status, cancelAtPeriodEnd: subscription.cancelAtPeriodEnd },
          },
        },
      });
      return subscription;
    });

    return NextResponse.json({ subscription: serializeSubscription(updated) });
  } catch (error) {
    console.error('admin_subscription_update_failed', { error });
    return NextResponse.json({ error: 'Unable to update subscription.' }, { status: 500 });
  }
}
