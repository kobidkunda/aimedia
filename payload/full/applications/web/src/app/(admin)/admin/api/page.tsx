import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminApi } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'API · Kalpivo Admin' };

export default async function ApiPage() {
  await requireAdminPageUser('/admin/api');
  const data = await getAdminApi();
  return (
    <AdminPage
      eyebrow="Platform"
      title="API"
      subtitle="API keys, scopes, rate limits and usage analytics."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
