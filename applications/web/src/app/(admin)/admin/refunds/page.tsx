import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminRefunds } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Refunds · Kalpivo Admin' };

export default async function RefundsPage() {
  await requireAdminPageUser('/admin/refunds');
  const data = await getAdminRefunds();
  return (
    <AdminPage
      eyebrow="Business"
      title="Refunds"
      subtitle="Refund requests, approvals and Stripe reconciliation."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
