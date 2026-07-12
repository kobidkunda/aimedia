import Link from 'next/link';

import { Card, EmptyState } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../../components/PagePrimitives';

export default async function ProjectOverviewPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Project overview"
        title="Project detail"
        description="A stable overview route for assets, jobs, review links and project recovery actions."
        analyticsId="page-project-overview"
        action={<Link className="button primary" href="/create">Create in project</Link>}
      />
      <Card>
        <dl className="definition-list">
          <div><dt>Project ID</dt><dd>{projectId}</dd></div>
          <div><dt>Storage policy</dt><dd>Permanent media belongs in MinIO buckets and metadata belongs in PostgreSQL.</dd></div>
        </dl>
      </Card>
      <EmptyState title="No project activity loaded" description="Jobs, assets and review links appear here once connected to this project." />
      <StateGrid />
    </div>
  );
}
