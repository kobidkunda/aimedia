import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminBackups } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Backups · Kalpivo Admin' };

export default async function BackupsPage() {
  await requireAdminPageUser('/admin/backups');
  const data = await getAdminBackups();
  return (
    <AdminPage
      eyebrow="Platform"
      title="Backups"
      subtitle="Scheduled, manual and recovery-tested backups."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
