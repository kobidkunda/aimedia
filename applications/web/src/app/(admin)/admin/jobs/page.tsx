import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminJobs } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Jobs · ISS Admin' };

export default async function JobsPage() {
  await requireAdminPageUser('/admin/jobs');
  const data = await getAdminJobs();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Jobs"
      subtitle="Every generation job across every workspace with status and credit usage."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
