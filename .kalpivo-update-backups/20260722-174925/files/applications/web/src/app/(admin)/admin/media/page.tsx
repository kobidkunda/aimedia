import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminMedia } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Media library · Kalpivo Admin' };

export default async function MediaPage() {
  await requireAdminPageUser('/admin/media');
  const data = await getAdminMedia();
  return (
    <AdminPage
      eyebrow="Content & media"
      title="Media library"
      subtitle="Every generated and uploaded asset across all workspaces."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
