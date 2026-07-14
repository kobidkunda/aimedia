import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminWorkers } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Workers · ISS Admin' };

export default async function WorkersPage() {
  await requireAdminPageUser('/admin/workers');
  const data = await getAdminWorkers();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Workers"
      subtitle="Live worker process status, liveness, and assignment."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
