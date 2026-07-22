import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminSecurity } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Security · Kalpivo Admin' };

export default async function SecurityPage() {
  await requireAdminPageUser('/admin/security');
  const data = await getAdminSecurity();
  return (
    <AdminPage
      eyebrow="Trust & support"
      title="Security"
      subtitle="Audit log, sign-in anomalies, device changes, key rotation."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
