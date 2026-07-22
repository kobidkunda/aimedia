import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminAbuse } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Abuse · Kalpivo Admin' };

export default async function AbusePage() {
  await requireAdminPageUser('/admin/abuse');
  const data = await getAdminAbuse();
  return (
    <AdminPage
      eyebrow="Trust & support"
      title="Abuse"
      subtitle="Policy violations, rate-limit trips and takedown queue."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
