import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminReconciliation } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Reconciliation · Kalpivo Admin' };

export default async function ReconciliationPage() {
  await requireAdminPageUser('/admin/reconciliation');
  const data = await getAdminReconciliation();
  return (
    <AdminPage
      eyebrow="Business"
      title="Reconciliation"
      subtitle="Cross-provider reconciliation of payments, jobs and credits."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
