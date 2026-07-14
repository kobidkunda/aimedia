import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminRouting } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Routing rules · ISS Admin' };

export default async function RoutingPage() {
  await requireAdminPageUser('/admin/routing');
  const data = await getAdminRouting();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Routing rules"
      subtitle="Provider routing, failover and priority rules."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
