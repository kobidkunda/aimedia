import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminSeo } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'SEO · Kalpivo Admin' };

export default async function SeoPage() {
  await requireAdminPageUser('/admin/seo');
  const data = await getAdminSeo();
  return (
    <AdminPage
      eyebrow="Content & media"
      title="SEO"
      subtitle="Structured data, sitemap, redirects and search console health."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
