import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminCredits } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Credit ledger · Kalpivo Admin' };

export default async function CreditsPage() {
  await requireAdminPageUser('/admin/credits');
  const data = await getAdminCredits();
  return (
    <AdminPage
      eyebrow="Business"
      title="Credit ledger"
      subtitle="Immutable credit movements, reservations and refunds."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
