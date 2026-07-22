import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminTemplates } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Templates · Kalpivo Admin' };

export default async function TemplatesPage() {
  await requireAdminPageUser('/admin/templates');
  const data = await getAdminTemplates();
  return (
    <AdminPage
      eyebrow="Content & media"
      title="Templates"
      subtitle="Approved, community and brand-locked template catalog."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
