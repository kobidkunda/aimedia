import Link from 'next/link';
import { ArrowLeft, ExternalLink, History, Layers, Settings2, Sparkles, Wand2, ListChecks, MessageCircle, Folder } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Project, Template, TemplateVersion, User } from '@prisma/client';
import { prisma } from '@iss/db';
import { requirePageUser } from '@/lib/page-auth';

export const dynamic = 'force-dynamic';

type TemplateDetail = Template & {
  versions: Array<Pick<TemplateVersion, 'id' | 'version' | 'createdAt'>>;
  projects: Array<Pick<Project, 'id' | 'name' | 'updatedAt'>>;
  owner: Pick<User, 'name'> | null;
};

async function loadTemplateDetail(userId: string, templateId: string): Promise<TemplateDetail | null> {
  return prisma.template.findFirst({
    where: {
      OR: [
        { id: templateId, ownerId: userId },
        { id: templateId, published: true },
      ],
    },
    include: {
      versions: { select: { id: true, version: true, createdAt: true }, orderBy: { version: 'desc' }, take: 10 },
      projects: { select: { id: true, name: true, updatedAt: true }, take: 8 },
      owner: { select: { name: true } },
    },
  }) as Promise<TemplateDetail | null>;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: Folder },
  { id: 'prompt', label: 'Prompt & config', icon: Sparkles },
  { id: 'versions', label: 'Versions', icon: History },
  { id: 'usage', label: 'Usage', icon: Wand2 },
  { id: 'settings', label: 'Settings', icon: Settings2 },
] as const;

export default async function TemplateDetailPage({ params }: { params: Promise<{ templateId: string }> }) {
  const user = await requirePageUser('/app');
  const { templateId } = await params;
  const template = await loadTemplateDetail(user.id, templateId);
  if (!template) {
    notFound();
  }
  return <TemplateDetailView template={template} />;
}

function TemplateDetailView({ template }: { template: TemplateDetail }) {
  const config = (template.config ?? {}) as Record<string, unknown>;
  const configEntries = Object.entries(config).filter(([k]) => k !== 'promptTemplate');

  return (
    <div className="templateDetail" data-analytics-id="page-template-detail">
      <header className="templateDetail__head">
        <div>
          <Link href="/app/templates" className="ui-link templateDetail__back">
            <ArrowLeft size={14} aria-hidden="true" /> Back to templates
          </Link>
          <span className="ui-eyebrow">Template · {template.kind}</span>
          <h1 className="ui-display-md">{template.name}</h1>
          {template.description ? <p className="ui-muted">{template.description}</p> : null}
          <p className="ui-muted">
            Updated {template.updatedAt.toLocaleString()} · {template.published ? 'Published' : 'Draft'}
            {template.owner?.name ? ` · Owner ${template.owner.name}` : ''}
          </p>
        </div>
        <div className="templateDetail__actions">
          <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
            <Sparkles size={14} aria-hidden="true" /> Use template
          </Link>
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--md">
            <Settings2 size={14} aria-hidden="true" /> Edit
          </button>
        </div>
      </header>

      <nav className="templateDetail__tabs" aria-label="Template sections">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <a key={t.id} href={`#${t.id}`} className="templateDetail__tab">
              <Icon size={14} aria-hidden="true" /> {t.label}
            </a>
          );
        })}
      </nav>

      <section id="overview" className="ui-card">
        <h2 className="ui-title">Overview</h2>
        <div className="dashboardHome__metrics" aria-label="Template metrics">
          <article className="ui-card"><span className="ui-stat__label">Kind</span><span className="ui-stat__value">{template.kind}</span></article>
          <article className="ui-card"><span className="ui-stat__label">Versions</span><span className="ui-stat__value">{template.versions.length}</span></article>
          <article className="ui-card"><span className="ui-stat__label">Projects</span><span className="ui-stat__value">{template.projects.length}</span></article>
          <article className="ui-card"><span className="ui-stat__label">Visibility</span><span className="ui-stat__value">{template.published ? 'Public' : 'Private'}</span></article>
        </div>
      </section>

      <section id="prompt" className="ui-card">
        <h2 className="ui-title">Prompt &amp; configuration</h2>
        {configEntries.length > 0 ? (
          <dl className="templateDetail__list">
            {configEntries.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className="ui-mono">{typeof v === 'string' ? v : JSON.stringify(v)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="ui-muted">No configuration recorded for this template yet.</p>
        )}
        {typeof config.promptTemplate === 'string' ? (
          <pre className="templateDetail__prompt">{config.promptTemplate}</pre>
        ) : null}
      </section>

      {template.versions.length > 0 ? (
        <section id="versions" className="ui-card">
          <h2 className="ui-title">Versions</h2>
          <table className="ui-table">
            <thead>
              <tr><th>Version</th><th>Created</th><th>Action</th></tr>
            </thead>
            <tbody>
              {template.versions.map((v) => (
                <tr key={v.id}>
                  <td>v{v.version}</td>
                  <td>{v.createdAt.toLocaleString()}</td>
                  <td><button type="button" className="ui-btn ui-btn--link ui-btn--sm">Restore</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {template.projects.length > 0 ? (
        <section id="usage" className="ui-card">
          <h2 className="ui-title">Used in projects</h2>
          <ul className="templateDetail__usage">
            {template.projects.map((p) => (
              <li key={p.id}>
                <Link href={`/app/projects/${p.id}`} className="ui-link">
                  <ExternalLink size={12} aria-hidden="true" /> {p.name}
                </Link>
                <span className="ui-muted">Updated {p.updatedAt.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section id="settings" className="ui-card">
        <h2 className="ui-title">Settings</h2>
        <ul className="ui-muted">
          <li><Layers size={12} aria-hidden="true" /> Visibility: {template.published ? 'published in template library' : 'private to your workspace'}</li>
          <li><ListChecks size={12} aria-hidden="true" /> {template.versions.length} version(s) tracked</li>
          <li><MessageCircle size={12} aria-hidden="true" /> Comments are scoped to projects that use this template</li>
        </ul>
      </section>
    </div>
  );
}
