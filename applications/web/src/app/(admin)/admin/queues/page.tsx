import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminQueues } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Queues · ISS Admin' };

export default async function QueuesPage() {
  await requireAdminPageUser('/admin/queues');
  const data = await getAdminQueues();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Queues"
      subtitle="BullMQ queue depth, latency and worker health."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
