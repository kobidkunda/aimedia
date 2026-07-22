import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminQueues, type AdminQueueRow } from '@/lib/route-data';
import { Table } from '@iss/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Queues · Kalpivo Admin' };

function QueueTable({ rows }: { rows: AdminQueueRow[] }) {
  const columns = [
    { key: 'name', header: 'Queue', render: (row: AdminQueueRow) => <code>{row.name}</code> },
    { key: 'waiting', header: 'Waiting', align: 'end' as const, render: (row: AdminQueueRow) => row.waiting },
    { key: 'active', header: 'Active', align: 'end' as const, render: (row: AdminQueueRow) => row.active },
    { key: 'completed', header: 'Completed', align: 'end' as const, render: (row: AdminQueueRow) => row.completed },
    { key: 'failed', header: 'Failed', align: 'end' as const, render: (row: AdminQueueRow) => row.failed },
    { key: 'delayed', header: 'Delayed', align: 'end' as const, render: (row: AdminQueueRow) => row.delayed },
    { key: 'paused', header: 'Paused', align: 'end' as const, render: (row: AdminQueueRow) => row.paused },
  ];
  return (
    <Table
      caption="BullMQ queue depth, latency and worker health."
      columns={columns}
      rows={rows}
      rowKey={(row) => row.name}
      empty={
        <div className="ui-page-state">
          <p className="ui-muted">Queue metrics are unavailable right now.</p>
        </div>
      }
    />
  );
}

export default async function QueuesPage() {
  await requireAdminPageUser('/admin/queues');
  const data = await getAdminQueues();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Queues"
      subtitle="BullMQ queue depth, latency and worker health."
    >
      <QueueTable rows={data} />
    </AdminPage>
  );
}
