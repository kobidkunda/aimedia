import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminPlans, getAdminSubscriptions } from '@/lib/route-data';

import { SubscriptionsClient } from './SubscriptionsClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Subscriptions · ISS Admin' };

export default async function SubscriptionsPage() {
  await requireAdminPageUser('/admin/subscriptions');
  const [subscriptions, plans] = await Promise.all([getAdminSubscriptions(), getAdminPlans()]);
  return (
    <AdminPage
      eyebrow="Business"
      title="Subscriptions"
      subtitle="Active, trialing, past-due and cancelled subscriptions."
    >
      <SubscriptionsClient
        plans={plans.map(({ code, name, active }) => ({ code, name, active }))}
        initialRows={subscriptions.map((subscription) => ({
          ...subscription,
          currentPeriodStart: subscription.currentPeriodStart.toISOString(),
          currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
          creditsGrantedAt: subscription.creditsGrantedAt?.toISOString() ?? null,
          trialEndsAt: subscription.trialEndsAt?.toISOString() ?? null,
          createdAt: subscription.createdAt.toISOString(),
          updatedAt: subscription.updatedAt.toISOString(),
        }))}
      />
    </AdminPage>
  );
}
