import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminInfrastructure } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Infrastructure · Kalpivo Admin' };

export default async function InfrastructurePage() {
  await requireAdminPageUser('/admin/infrastructure');
  const data = await getAdminInfrastructure();
  return (
    <AdminPage
      eyebrow="Platform"
      title="Infrastructure"
      subtitle="Database, Redis, MinIO and worker pool health."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
