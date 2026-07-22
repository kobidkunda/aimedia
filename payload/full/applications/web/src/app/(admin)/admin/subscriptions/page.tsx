import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminSubscriptions } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Subscriptions · Kalpivo Admin' };

export default async function SubscriptionsPage() {
  await requireAdminPageUser('/admin/subscriptions');
  const data = await getAdminSubscriptions();
  return (
    <AdminPage
      eyebrow="Business"
      title="Subscriptions"
      subtitle="Active, trialing, past-due and cancelled subscriptions."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
