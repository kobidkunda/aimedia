import Link from 'next/link';

import { Badge, EmptyState, Table, type Column } from '@iss/ui';

import { formatBytes, PageHeader, StateGrid } from '../../../components/PagePrimitives';
import { requirePageUser } from '../../../lib/page-auth';
import { getAssetsForUser, type AssetListItem } from '../../../lib/route-data';

const columns: Column<AssetListItem>[] = [
  { key: 'kind', header: 'Kind', render: (row) => <Badge tone="info">{row.kind}</Badge> },
  { key: 'project', header: 'Project', render: (row) => <Link href={`/projects/${row.projectId}`}>{row.projectName}</Link> },
  { key: 'mime', header: 'Format', render: (row) => row.mimeType },
  { key: 'bytes', header: 'Size', render: (row) => formatBytes(row.bytes), align: 'end' },
  { key: 'created', header: 'Created', render: (row) => row.createdAt.toLocaleString('en-US', { timeZone: 'UTC' }) },
];

export default async function AssetsPage() {
  const user = await requirePageUser('/assets');
  const assets = await getAssetsForUser(user.id);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Assets"
        title="Asset library"
        description="Browse generated and uploaded media with ownership, status and storage metadata intact."
        analyticsId="page-assets"
        action={<Link className="button primary" href="/create">Upload or generate</Link>}
      />
      <Table
        caption="Generated and uploaded assets"
        columns={columns}
        rows={assets}
        rowKey={(row) => row.id}
        empty={<EmptyState title="No assets" description="Generated media and signed uploads appear here after processing." />}
      />
      <StateGrid />
    </div>
  );
}
