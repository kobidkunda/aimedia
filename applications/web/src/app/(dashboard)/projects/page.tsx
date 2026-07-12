import Link from 'next/link';

import { EmptyState, Table, type Column } from '@iss/ui';

import { EmptyAction, PageHeader, StateGrid } from '../../../components/PagePrimitives';
import { requirePageUser } from '../../../lib/page-auth';
import { getProjectsForUser, type ProjectListItem } from '../../../lib/route-data';

const columns: Column<ProjectListItem>[] = [
  { key: 'name', header: 'Project', render: (row) => <Link href={`/projects/${row.id}`}>{row.name}</Link> },
  { key: 'assets', header: 'Assets', render: (row) => row.assetCount, align: 'end' },
  { key: 'jobs', header: 'Jobs', render: (row) => row.jobCount, align: 'end' },
  { key: 'updated', header: 'Updated', render: (row) => row.updatedAt.toLocaleString('en-US', { timeZone: 'UTC' }) },
];

export default async function ProjectsPage() {
  const user = await requirePageUser('/projects');
  const projects = await getProjectsForUser(user.id);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Projects"
        title="Creative production scopes"
        description="Organize generations, assets, comments, review links, and brand kits by project."
        analyticsId="page-projects"
        action={<Link className="button primary" href="/create">New generation</Link>}
      />
      <Table
        caption="Workspace projects"
        columns={columns}
        rows={projects}
        rowKey={(row) => row.id}
        empty={<EmptyState title="No projects" description="Start with a project so assets and jobs have an owner." action={<EmptyAction href="/create">Create project</EmptyAction>} />}
      />
      <StateGrid />
    </div>
  );
}
