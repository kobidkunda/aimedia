import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminStorage } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Storage · Kalpivo Admin' };

export default async function StoragePage() {
  await requireAdminPageUser('/admin/storage');
  const data = await getAdminStorage();
  return (
    <AdminPage
      eyebrow="Content & media"
      title="Storage"
      subtitle="Object storage buckets, replication, lifecycle and quotas."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
