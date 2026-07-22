import Link from 'next/link';
import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminJobs, type AdminJobRow } from '@/lib/route-data';
import { Badge, Table } from '@iss/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Jobs · Kalpivo Admin' };

const STATUS_TONE: Record<string, 'good' | 'neutral' | 'warn' | 'accent'> = {
  QUEUED: 'neutral',
  RUNNING: 'accent',
  SUCCEEDED: 'good',
  FAILED: 'warn',
  CANCELLED: 'warn',
  REFUNDED: 'neutral',
};

function JobTable({ rows }: { rows: AdminJobRow[] }) {
  const columns = [
    {
      key: 'id',
      header: 'Job',
      render: (row: AdminJobRow) => (
        <Link className="admin-link" href={`/admin/jobs/${row.id}`}>
          {row.id}
        </Link>
      ),
    },
    {
      key: 'project',
      header: 'Project',
      render: (row: AdminJobRow) => row.projectName ?? <span className="ui-muted">—</span>,
    },
    { key: 'type', header: 'Type', render: (row: AdminJobRow) => <Badge tone="info">{row.type}</Badge> },
    {
      key: 'status',
      header: 'Status',
      render: (row: AdminJobRow) => (
        <div>
          <Badge tone={STATUS_TONE[row.status] ?? 'neutral'}>{row.status}</Badge>
          {row.error ? (
            <div className="adminError" title={row.error}>
              {row.error}
            </div>
          ) : null}
        </div>
      ),
    },
    { key: 'model', header: 'Model', render: (row: AdminJobRow) => row.modelId ?? <span className="ui-muted">—</span> },
    { key: 'credits', header: 'Credits', align: 'end' as const, render: (row: AdminJobRow) => row.costCredits },
    { key: 'attempts', header: 'Attempts', align: 'end' as const, render: (row: AdminJobRow) => row.attempts },
    {
      key: 'createdAt',
      header: 'Queued',
      render: (row: AdminJobRow) => row.createdAt.toLocaleString(),
    },
  ];
  return (
    <Table
      caption="Every generation job across every workspace with status and credit usage."
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={
        <div className="ui-page-state">
          <p className="ui-muted">No jobs have been recorded yet.</p>
        </div>
      }
    />
  );
}

export default async function JobsPage() {
  await requireAdminPageUser('/admin/jobs');
  const data = await getAdminJobs();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Jobs"
      subtitle="Every generation job across every workspace with status and credit usage."
    >
      <JobTable rows={data} />
    </AdminPage>
  );
}
