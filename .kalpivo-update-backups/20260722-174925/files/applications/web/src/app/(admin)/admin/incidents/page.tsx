import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminIncidents } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Incidents · Kalpivo Admin' };

export default async function IncidentsPage() {
  await requireAdminPageUser('/admin/incidents');
  const data = await getAdminIncidents();
  return (
    <AdminPage
      eyebrow="Platform"
      title="Incidents"
      subtitle="Open incidents, on-call rotation and post-mortems."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
