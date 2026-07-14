import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Badge, Card, EmptyState } from '@iss/ui';

import { formatBytes, PageHeader } from '../../../../components/PagePrimitives';
import { requirePageUser } from '../../../../lib/page-auth';
import { getProjectDetail } from '../../../../lib/route-data';

export default async function ProjectOverviewPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const user = await requirePageUser(`/projects/${projectId}`);
  const project = await getProjectDetail(user.id, projectId);
  if (!project) notFound();

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Project"
        title={project.name}
        description={`Created ${project.createdAt.toLocaleDateString('en-US', { timeZone: 'UTC' })} · ${project.assetCount} asset${project.assetCount !== 1 ? 's' : ''} · ${project.jobCount} job${project.jobCount !== 1 ? 's' : ''}`}
        analyticsId="page-project-overview"
        action={<Link className="button primary" href="/create">Create in project</Link>}
      />
      <div className="grid two">
        <Card>
          <h2>Recent assets</h2>
          {project.recentAssets.length ? (
            <div className="page-list">
              {project.recentAssets.map((asset) => (
                <div className="page-row" key={asset.id}>
                  <strong><Badge tone="info">{asset.kind}</Badge> {asset.mimeType}</strong>
                  <span>{formatBytes(asset.bytes)} · {asset.createdAt.toLocaleString('en-US', { timeZone: 'UTC' })}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No assets" description="Upload or generate assets and they will appear here." action={<Link className="button primary" href="/create">Create now</Link>} />
          )}
        </Card>
        <Card>
          <h2>Recent jobs</h2>
          {project.recentJobs.length ? (
            <div className="page-list">
              {project.recentJobs.map((job) => (
                <div className="page-row" key={job.id}>
                  <strong><Badge tone={job.status === 'SUCCEEDED' ? 'good' : job.status === 'FAILED' ? 'bad' : 'neutral'}>{job.status}</Badge></strong>
                  <span>{job.costCredits} credits · {job.createdAt.toLocaleString('en-US', { timeZone: 'UTC' })}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No jobs" description="Submit a generation or media job and it will appear here." action={<Link className="button primary" href="/create">Create now</Link>} />
          )}
        </Card>
      </div>
      {project.archivedAt && (
        <Card>
          <p>This project was archived on {project.archivedAt.toLocaleDateString('en-US', { timeZone: 'UTC' })}.</p>
        </Card>
      )}
    </div>
  );
}
