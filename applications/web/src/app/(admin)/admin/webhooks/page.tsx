import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminWebhooks } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Webhooks · Kalpivo Admin' };

export default async function WebhooksPage() {
  await requireAdminPageUser('/admin/webhooks');
  const data = await getAdminWebhooks();
  return (
    <AdminPage
      eyebrow="Platform"
      title="Webhooks"
      subtitle="Webhook endpoints, delivery logs and retry policy."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
