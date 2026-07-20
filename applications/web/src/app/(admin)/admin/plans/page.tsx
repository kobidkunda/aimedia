import { AdminPage } from '@/components/admin/AdminPage';
import { PlansClient } from './PlansClient';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminPlans } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Plans · ISS Admin' };

export default async function PlansPage() {
  await requireAdminPageUser('/admin/plans');
  const plans = await getAdminPlans();
  return (
    <AdminPage
      eyebrow="Business"
      title="Plans"
      subtitle="Plan definitions, entitlements, and pricing tiers."
    >
      <PlansClient
        initialRows={plans.map((plan) => ({
          id: plan.id,
          code: plan.code,
          name: plan.name,
          monthlyCredits: plan.monthlyCredits,
          priceMinor: plan.priceMinor,
          currency: plan.currency,
          active: plan.active,
          annualCredits: plan.annualCredits,
          annualPriceMinor: plan.annualPriceMinor,
          trialDays: plan.trialDays,
          position: plan.position,
          _count: { subscriptions: plan._count.subscriptions },
        }))}
      />
    </AdminPage>
  );
}
