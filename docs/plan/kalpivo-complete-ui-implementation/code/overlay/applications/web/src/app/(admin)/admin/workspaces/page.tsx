import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminWorkspaces } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Workspaces · Kalpivo Admin' };

export default async function WorkspacesPage() {
  await requireAdminPageUser('/admin/workspaces');
  const data = await getAdminWorkspaces();
  return (
    <AdminPage
      eyebrow="People"
      title="Workspaces"
      subtitle="Manage workspace accounts, members and capability assignments."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
