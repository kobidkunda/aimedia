import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminCms } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'CMS · Kalpivo Admin' };

export default async function CmsPage() {
  await requireAdminPageUser('/admin/cms');
  const data = await getAdminCms();
  return (
    <AdminPage
      eyebrow="Content & media"
      title="CMS"
      subtitle="Marketing content, help center articles and legal pages."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
