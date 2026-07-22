import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminPlans } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Plans · Kalpivo Admin' };

export default async function PlansPage() {
  await requireAdminPageUser('/admin/plans');
  const data = await getAdminPlans();
  return (
    <AdminPage
      eyebrow="Business"
      title="Plans"
      subtitle="Plan definitions, entitlements, and pricing tiers."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
