import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { collectServiceStatus } from '@/lib/service-status';
import { StatusClient } from './StatusClient';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Service status · Kalpivo Admin' };

function formatCheckedAt(checkedAt: string): string {
  const date = new Date(checkedAt);
  if (Number.isNaN(date.valueOf())) return checkedAt;
  return date.toLocaleString();
}

export default async function AdminStatusPage() {
  await requireAdminPageUser('/admin/status');
  const report = await collectServiceStatus();

  return (
    <AdminPage
      eyebrow="Platform"
      title="Service status"
      subtitle="Live checks for infrastructure, application runtime, and every configured AI capability."
      actions={
        <span className="ui-muted ui-micro-cap">Updated {formatCheckedAt(report.generatedAt)}</span>
      }
    >
      <StatusClient initialReport={report} />
    </AdminPage>
  );
}
