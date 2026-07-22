import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminCompliance } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Compliance · Kalpivo Admin' };

export default async function CompliancePage() {
  await requireAdminPageUser('/admin/compliance');
  const data = await getAdminCompliance();
  return (
    <AdminPage
      eyebrow="Trust & support"
      title="Compliance"
      subtitle="SOC 2, GDPR, data subject requests and vendor reviews."
      empty={{ title: 'No data yet', description: 'Nothing to display for this view.' }}
    />
  );
}
