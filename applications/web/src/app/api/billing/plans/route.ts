import { NextResponse } from 'next/server';

import prisma from '@iss/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const plans = await prisma.subscriptionPlan.findMany({
    where: { active: true },
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
  });
  return NextResponse.json({
    plans: plans.map((plan) => ({
      code: plan.code,
      name: plan.name,
      monthlyCredits: plan.monthlyCredits,
      priceMinor: plan.priceMinor,
      currency: plan.currency,
      annualCredits: plan.annualCredits,
      annualPriceMinor: plan.annualPriceMinor,
      maxProjects: plan.maxProjects,
      teamSeats: plan.teamSeats,
      queuePriority: plan.queuePriority,
      trialDays: plan.trialDays,
      features: Array.isArray(plan.features) ? (plan.features as unknown[]) : [],
    })),
  });
}
