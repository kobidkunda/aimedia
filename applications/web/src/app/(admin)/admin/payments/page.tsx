import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminPayments } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Payments · Kalpivo Admin' };

export default async function PaymentsPage() {
  await requireAdminPageUser('/admin/payments');
  const data = await getAdminPayments();
  return (
    <AdminPage
      eyebrow="Business"
      title="Payments"
      subtitle="Payment intents, captures, refunds and provider reconciliation."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
