import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminAppeals } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Appeals · Kalpivo Admin' };

export default async function AppealsPage() {
  await requireAdminPageUser('/admin/appeals');
  const data = await getAdminAppeals();
  return (
    <AdminPage
      eyebrow="Trust & support"
      title="Appeals"
      subtitle="User appeals against moderation or billing decisions."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
