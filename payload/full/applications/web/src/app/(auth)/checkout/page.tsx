import type { Metadata } from 'next';
import prisma from '@iss/db';
import { CheckoutClient } from './CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout · Kalpivo',
  description: 'Transparent plan checkout. No setup fees, cancel anytime.',
};

export const dynamic = 'force-dynamic';

async function loadPlans() {
  const plans = await prisma.subscriptionPlan.findMany({
    where: { active: true },
    orderBy: [{ position: 'asc' }, { name: 'asc' }],
  });
  const out: Record<string, any> = {};
  for (const p of plans) {
    const features = Array.isArray(p.features)
      ? (p.features as unknown[]).filter((f): f is string => typeof f === 'string')
      : [];
    out[p.code] = {
      id: p.code,
      name: p.name,
      priceMinor: p.priceMinor,
      annualPriceMinor: p.annualPriceMinor,
      currency: p.currency,
      credits: p.monthlyCredits,
      annualCredits: p.annualCredits,
      trialDays: p.trialDays,
      features: features.length > 0 ? features : [`${p.monthlyCredits.toLocaleString()} credits / month`],
    };
  }
  return out;
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams?: Promise<{ plan?: string; cadence?: 'month' | 'year'; coupon?: string; workspaceId?: string }>;
}) {
  const plans = await loadPlans();
  const params = searchParams ? await searchParams : {};
  return (
    <CheckoutClient
      initialPlans={plans}
      initialPlanId={params.plan || 'growth'}
      initialCadence={params.cadence || 'month'}
      initialCoupon={params.coupon}
      initialWorkspaceId={params.workspaceId}
    />
  );
}
