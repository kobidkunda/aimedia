import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminAffiliates } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Affiliates · Kalpivo Admin' };

export default async function AffiliatesPage() {
  await requireAdminPageUser('/admin/affiliates');
  const data = await getAdminAffiliates();
  return (
    <AdminPage
      eyebrow="Growth"
      title="Affiliates"
      subtitle="Partner payouts, commissions and creative approvals."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
