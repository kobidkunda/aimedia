import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminSupport } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Support · Kalpivo Admin' };

export default async function SupportPage() {
  await requireAdminPageUser('/admin/support');
  const data = await getAdminSupport();
  return (
    <AdminPage
      eyebrow="Trust & support"
      title="Support"
      subtitle="Open tickets, response SLAs and CSAT trends."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
