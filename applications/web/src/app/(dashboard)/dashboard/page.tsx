import Link from 'next/link';

import { BarChart, Card, EmptyState, PermissionDenied, Progress } from '@iss/ui';

import { PageHeader, StateGrid } from '../../../components/PagePrimitives';
import { requirePageUser } from '../../../lib/page-auth';
import { getDashboardData } from '../../../lib/route-data';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ denied?: string }>;
}) {
  const user = await requirePageUser('/dashboard');
  const data = await getDashboardData(user.id);

  const resolvedParams = searchParams ? await searchParams : null;
  const denied = resolvedParams?.denied;

  return (
    <div className="page-stack">
      {denied === 'admin' && (
        <PermissionDenied
          title="Admin access required"
          description="Your account does not have administrative permissions. Please log in as an administrator to access the operations console."
        />
      )}
      <PageHeader
        eyebrow="Home"
        title="Workspace dashboard"
        description="Track credits, active generation work, recent projects, and media output from one operational surface."
        analyticsId="page-dashboard"
        action={<Link className="button primary" href="/create">Create asset</Link>}
      />
      <div className="metrics">
        <Metric label="Projects" value={data.projectCount.toString()} detail="Owned workspaces and campaigns" />
        <Metric label="Active jobs" value={data.activeJobCount.toString()} detail="Queued or running now" />
        <Metric label="Assets" value={data.assetCount.toString()} detail="Stored in MinIO-backed buckets" />
      </div>
      <div className="grid two">
        <Card>
          <h2>Recent projects</h2>
          {data.recentProjects.length ? (
            <div className="page-list">
              {data.recentProjects.map((project) => (
                <Link className="page-row" key={project.id} href={`/projects/${project.id}`}>
                  <strong>{project.name}</strong>
                  <span>{project.updatedAt.toLocaleString('en-US', { timeZone: 'UTC' })}</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No projects yet" description="Create a project before queueing generation work." action={<Link className="button primary" href="/projects">Create project</Link>} />
          )}
        </Card>
        <Card>
          <h2>Credit activity</h2>
          {data.creditSeries.length ? (
            <BarChart data={data.creditSeries} caption="Credit ledger activity for recent entries" />
          ) : (
            <EmptyState title="No credit movement" description="Purchases, grants, reservations and refunds appear here." />
          )}
        </Card>
      </div>
      <Card>
        <h2>Job tray</h2>
        {data.recentJobs.length ? (
          <div className="job-list">
            {data.recentJobs.map((job) => (
              <div className="job-row" key={job.id}>
                <div>
                  <strong>{job.id}</strong>
                  <span>{job.costCredits} credits · {job.createdAt.toLocaleString('en-US', { timeZone: 'UTC' })}</span>
                </div>
                <Progress value={job.status === 'SUCCEEDED' ? 100 : job.status === 'RUNNING' ? 60 : 10} label={`${job.id} progress`} />
                <em>{job.status}</em>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No generation jobs" description="Submitted jobs appear here with status, retries and completion evidence." />
        )}
      </Card>
      <StateGrid />
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}
