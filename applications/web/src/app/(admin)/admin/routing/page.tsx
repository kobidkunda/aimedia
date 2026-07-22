import { AdminPage } from '@/components/admin/AdminPage';
import { requireAdminPageUser } from '@/lib/page-auth';
import { getAdminRouting, type AdminRouteRow } from '@/lib/route-data';
import { Badge, Table } from '@iss/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Routing rules · Kalpivo Admin' };

function routeTone(row: AdminRouteRow): 'good' | 'warn' | 'bad' | 'neutral' {
  if (!row.providerEnabled || !row.enabled) return 'neutral';
  if (row.circuitOpen) return 'bad';
  if (row.maintenanceMode) return 'warn';
  return 'good';
}

function routeLabel(row: AdminRouteRow): string {
  if (!row.providerEnabled) return 'Provider disabled';
  if (!row.enabled) return 'Model disabled';
  if (row.circuitOpen) return 'Circuit open';
  if (row.maintenanceMode) return 'Maintenance';
  return 'Eligible';
}

function RouteTable({ rows }: { rows: AdminRouteRow[] }) {
  const columns = [
    { key: 'capability', header: 'Capability', render: (row: AdminRouteRow) => <Badge tone="info">{row.capability}</Badge> },
    {
      key: 'provider',
      header: 'Provider',
      render: (row: AdminRouteRow) => (
        <div>
          <div>{row.providerName}</div>
          <div className="ui-muted">{row.modelName}</div>
        </div>
      ),
    },
    { key: 'credits', header: 'Credits', align: 'end' as const, render: (row: AdminRouteRow) => row.creditCost },
    {
      key: 'status',
      header: 'Routing status',
      render: (row: AdminRouteRow) => <Badge tone={routeTone(row)}>{routeLabel(row)}</Badge>,
    },
  ];
  return (
    <Table
      caption="Provider routing, failover and priority rules."
      columns={columns}
      rows={rows}
      rowKey={(row) => row.id}
      empty={
        <div className="ui-page-state">
          <p className="ui-muted">No provider models are configured yet.</p>
        </div>
      }
    />
  );
}

export default async function RoutingPage() {
  await requireAdminPageUser('/admin/routing');
  const data = await getAdminRouting();
  return (
    <AdminPage
      eyebrow="AI operations"
      title="Routing rules"
      subtitle="Provider routing, failover and priority rules."
    >
      <RouteTable rows={data} />
    </AdminPage>
  );
}
