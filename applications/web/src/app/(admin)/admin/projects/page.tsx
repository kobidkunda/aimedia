import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminProjects } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Projects · Kalpivo Admin' };

export default async function ProjectsPage() {
  await requireAdminPageUser('/admin/projects');
  const data = await getAdminProjects();
  return (
    <AdminPage
      eyebrow="Content and media"
      title="Projects"
      subtitle="Browse, inspect and manage user campaigns and project lists."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
