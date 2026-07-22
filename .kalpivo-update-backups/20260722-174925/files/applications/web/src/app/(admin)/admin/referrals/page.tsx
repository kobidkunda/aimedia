import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminReferrals } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Referrals · Kalpivo Admin' };

export default async function ReferralsPage() {
  await requireAdminPageUser('/admin/referrals');
  const data = await getAdminReferrals();
  return (
    <AdminPage
      eyebrow="Growth"
      title="Referrals"
      subtitle="Referral codes, rewards and fraud signals."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
