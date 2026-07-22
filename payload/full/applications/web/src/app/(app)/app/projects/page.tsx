import Link from 'next/link';
import { ArrowRight, Folder, Plus, Search } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getProjectsForUser, type ProjectListItem } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const user = await requirePageUser('/app');
  const projects = await getProjectsForUser(user.id).catch(() => [] as ProjectListItem[]);
  return (
    <div className="libraryPage" data-analytics-id="page-projects">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Library</span>
          <h1 className="ui-display-md">Projects</h1>
          <p className="ui-muted">Every campaign, storyboard and export in one place.</p>
        </div>
        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
          <Plus size={14} aria-hidden="true" /> New project
        </Link>
      </header>

      <div className="libraryPage__toolbar">
        <label className="libraryPage__search">
          <Search size={14} aria-hidden="true" />
          <input placeholder="Search projects" aria-label="Search projects" />
        </label>
        <div className="ui-segmented" role="group" aria-label="Layout">
          <button type="button" className="ui-segmented__option" aria-pressed="true">Grid</button>
          <button type="button" className="ui-segmented__option" aria-pressed="false">List</button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true">
            <Folder size={28} />
          </span>
          <h2 className="ui-title">No projects yet</h2>
          <p className="ui-muted">Start a campaign, storyboard, or single-shot experiment. You can rename and share it later.</p>
          <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
            Start a project <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="libraryPage__grid">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/app/projects/${project.id}`} className="libraryPage__card ui-card">
                <div className="libraryPage__cardPreview" aria-hidden="true">
                  <Folder size={24} />
                </div>
                <header>
                  <strong>{project.name}</strong>
                  <span className="ui-muted">{project.assetCount} assets</span>
                </header>
                <footer>
                  <span className="ui-muted">Updated {project.updatedAt.toLocaleDateString()}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </footer>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
