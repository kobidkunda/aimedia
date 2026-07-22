import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminAnalytics } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Analytics · Kalpivo Admin' };

export default async function AnalyticsPage() {
  await requireAdminPageUser('/admin/analytics');
  const data = await getAdminAnalytics();
  return (
    <AdminPage
      eyebrow="Growth"
      title="Analytics"
      subtitle="Usage charts, traffic patterns and aggregate logs."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
