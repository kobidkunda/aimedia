import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminRoles } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Roles & permissions · Kalpivo Admin' };

export default async function RolesPage() {
  await requireAdminPageUser('/admin/roles');
  const data = await getAdminRoles();
  return (
    <AdminPage
      eyebrow="People"
      title="Roles & permissions"
      subtitle="Define roles, capability matrix and inheritance rules."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
