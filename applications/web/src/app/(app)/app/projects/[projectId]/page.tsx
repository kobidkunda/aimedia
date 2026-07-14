import Link from 'next/link';
import { ArrowRight, Files, Folder, History, ListChecks, MessageCircle, Settings2, Sparkles, Wand2 } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requirePageUser } from '@/lib/page-auth';
import { getProjectDetail, type ProjectDetail } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Folder },
  { id: 'storyboard', label: 'Storyboard', icon: ListChecks },
  { id: 'generations', label: 'Generations', icon: Wand2 },
  { id: 'editor', label: 'Editor', icon: Sparkles },
  { id: 'assets', label: 'Assets', icon: Files },
  { id: 'exports', label: 'Exports', icon: ArrowRight },
  { id: 'comments', label: 'Comments', icon: MessageCircle },
  { id: 'activity', label: 'Activity', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings2 },
] as const;

export default async function ProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const user = await requirePageUser('/app');
  const { projectId } = await params;
  const project = await getProjectDetail(user.id, projectId);
  if (!project) {
    notFound();
  }
  return <ProjectDetailView project={project} />;
}

function ProjectDetailView({ project }: { project: ProjectDetail }) {
  return (
    <div className="projectDetail" data-analytics-id="page-project-detail">
      <header className="projectDetail__head">
        <div>
          <span className="ui-eyebrow">Project</span>
          <h1 className="ui-display-md">{project.name}</h1>
          <p className="ui-muted">
            {project.assetCount} assets · {project.jobCount} jobs · updated {project.updatedAt.toLocaleString()}
          </p>
        </div>
        <div className="projectDetail__actions">
          <Link href={`/app/editor/${project.id}`} className="ui-btn ui-btn--primary ui-btn--md">
            <Sparkles size={14} /> Open editor
          </Link>
        </div>
      </header>
      <nav className="projectDetail__tabs" aria-label="Project sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <a key={t.id} href={`#${t.id}`} className="projectDetail__tab">
              <Icon size={16} aria-hidden="true" /> {t.label}
            </a>
          );
        })}
      </nav>
      <section id="overview" className="ui-card">
        <h2 className="ui-title">Overview</h2>
        <p className="ui-muted">A summary of the project&apos;s assets, recent jobs and team activity.</p>
        <div className="dashboardHome__metrics" aria-label="Project metrics">
          <article className="ui-card"><span className="ui-stat__label">Assets</span><span className="ui-stat__value">{project.assetCount}</span></article>
          <article className="ui-card"><span className="ui-stat__label">Jobs</span><span className="ui-stat__value">{project.jobCount}</span></article>
          <article className="ui-card"><span className="ui-stat__label">Created</span><span className="ui-stat__value">{project.createdAt.toLocaleDateString()}</span></article>
        </div>
      </section>
    </div>
  );
}
