import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminWorkers, type AdminWorkerRow } from '@/lib/route-data';
import { Badge, Table } from '@iss/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Workers · Kalpivo Admin' };

function WorkerTable({ rows }: { rows: AdminWorkerRow[] }) {
  const columns = [
    { key: 'queue', header: 'Queue', render: (row: AdminWorkerRow) => <code>{row.queue}</code> },
    { key: 'id', header: 'Worker', render: (row: AdminWorkerRow) => row.id },
    {
      key: 'status',
      header: 'Status',
      render: () => <Badge tone="good">Online</Badge>,
    },
    {
      key: 'idle',
      header: 'Idle',
      align: 'end' as const,
      render: (row: AdminWorkerRow) => `${row.idleSeconds}s`,
    },
    {
      key: 'connectedAt',
      header: 'Connected',
      render: (row: AdminWorkerRow) =>
        row.connectedAt ? row.connectedAt.toLocaleString() : <span className="ui-muted">—</span>,
    },
  ];
  return (
    <Table
      caption="Live worker process status, liveness, and assignment."
      columns={columns}
      rows={rows}
      rowKey={(row) => `${row.queue}-${row.id}`}
      empty={
        <div className="ui-page-state">
          <p className="ui-muted">No worker processes are connected right now.</p>
        </div>
      }
    />
  );
}

export default async function WorkersPage() {
  await requireAdminPageUser('/admin/workers');
  const data = await getAdminWorkers();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Workers"
      subtitle="Live worker process status, liveness, and assignment."
    >
      <WorkerTable rows={data} />
    </AdminPage>
  );
}
