import Link from 'next/link';
import { ArrowRight, Folder, Sparkles, Wand2 } from 'lucide-react';
import type { DashboardData, ShellUser } from '@/lib/route-data';

export interface CustomerDashboardProps {
  user: ShellUser;
  data: DashboardData;
}

export function CustomerDashboard({ user, data }: CustomerDashboardProps) {
  const isNewUser = data.projectCount === 0 && data.assetCount === 0;
  const isHighUsage = data.projectCount > 8 || data.activeJobCount > 5;
  const creditsUsed30d = data.creditSeries?.reduce?.((sum, c) => sum + c.value, 0) ?? 0;

  return (
    <div className="dashboardHome" data-analytics-id="page-app-home">
      <header className="dashboardHome__hero">
        <div>
          <span className="ui-eyebrow">Workspace</span>
          <h1 className="ui-display-md">
            {greetingFor(user)}, {firstName(user)}.
          </h1>
          <p className="ui-muted">
            {isNewUser
              ? 'A calm place to start. Try a prompt, save a brand kit, and ship your first asset.'
              : isHighUsage
                ? 'You are running at scale. Here is the operational view across projects, jobs and credits.'
                : 'Pick up where you left off, or start something new.'}
          </p>
        </div>
        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--lg" data-analytics-id="dashboard-create">
          <Sparkles size={16} aria-hidden="true" /> New campaign
        </Link>
      </header>

      {isNewUser && <NewUserChecklist />}

      <section className="dashboardHome__metrics" aria-label="At a glance">
        <Stat label="Active jobs" value={data.activeJobCount.toString()} hint="Queued or running right now" />
        <Stat label="Projects" value={data.projectCount.toString()} hint="Owned workspaces and campaigns" />
        <Stat label="Assets" value={data.assetCount.toString()} hint="Stored in MinIO-backed buckets" />
        <Stat label="Credits used (30d)" value={creditsUsed30d.toLocaleString()} hint="Rolling monthly spend" />
      </section>

      <section className="dashboardHome__panels" aria-label="Continue working">
        <Panel title="Recent projects" href="/app/projects" action="View all">
          {data.recentProjects.length === 0 ? (
            <EmptyHint
              icon={<Folder size={20} aria-hidden="true" />}
              title="No projects yet"
              description="Start a campaign to see it appear here."
              cta={{ label: 'Start a project', href: '/app/create' }}
            />
          ) : (
            <ul className="dashboardHome__projectList">
              {data.recentProjects.map((p) => (
                <li key={p.id}>
                  <Link href={`/app/projects/${p.id}`} className="dashboardHome__projectRow">
                    <strong>{p.name}</strong>
                    <span className="ui-muted">{p.updatedAt.toLocaleDateString()}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Active jobs" href="/app/jobs" action="View all">
          {data.recentJobs.length === 0 ? (
            <EmptyHint
              icon={<Wand2 size={20} aria-hidden="true" />}
              title="No jobs running"
              description="Submit a generation to see live progress here."
              cta={{ label: 'Open create hub', href: '/app/create' }}
            />
          ) : (
            <ul className="dashboardHome__jobList">
              {data.recentJobs.map((j) => (
                <li key={j.id} className="dashboardHome__jobRow">
                  <span className={`ui-badge ui-badge--${j.status === 'FAILED' ? 'bad' : j.status === 'SUCCEEDED' ? 'good' : 'processing'}`}>
                    <span className="ui-pill__dot" /> {j.status}
                  </span>
                  <span className="ui-muted">{j.costCredits} credits</span>
                  <span className="ui-muted">{j.createdAt.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </section>
    </div>
  );
}

function NewUserChecklist() {
  // Tips are intentionally derived from real app affordances, not demo copy.
  // Each step points at a real page the user can complete in under a minute.
  const tips = [
    { id: 't1', title: 'Generate your first image', description: 'A 4-credit draft you can iterate on in seconds.', href: '/app/create/image' },
    { id: 't2', title: 'Save a brand kit', description: 'Add logos, colors, fonts and approved claims.', href: '/app/brand' },
    { id: 't3', title: 'Try a product ad template', description: 'Storyboard, copy and export in one flow.', href: '/app/create/product-ad' },
  ];
  return (
    <section className="dashboardHome__newUser" aria-label="Getting started">
      <header>
        <h2 className="ui-title">Get from sign-up to first result in under 10 minutes</h2>
        <p className="ui-muted">Three starter steps. Skip any time.</p>
      </header>
      <ol>
        {tips.map((t, i) => (
          <li key={t.id}>
            <span className="dashboardHome__newUserIndex" aria-hidden="true">{i + 1}</span>
            <div>
              <strong>{t.title}</strong>
              <p className="ui-muted">{t.description}</p>
            </div>
            <Link href={t.href} className="ui-btn ui-btn--secondary ui-btn--sm">
              Open <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="ui-card">
      <span className="ui-stat__label">{label}</span>
      <span className="ui-stat__value">{value}</span>
      <span className="ui-stat__caption">{hint}</span>
    </article>
  );
}

function Panel({
  title,
  href,
  action,
  children,
}: {
  title: string;
  href: string;
  action?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="ui-card dashboardHome__panel">
      <header>
        <h3 className="ui-title">{title}</h3>
        {action && (
          <Link href={href} className="ui-btn ui-btn--link ui-btn--sm">
            {action} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </header>
      {children}
    </article>
  );
}

function EmptyHint({
  icon,
  title,
  description,
  cta,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  cta: { label: string; href: string };
}) {
  return (
    <div className="dashboardHome__empty">
      <span className="dashboardHome__emptyIcon" aria-hidden="true">{icon}</span>
      <div>
        <strong>{title}</strong>
        <p className="ui-muted">{description}</p>
      </div>
      <Link href={cta.href} className="ui-btn ui-btn--primary ui-btn--sm">
        {cta.label} <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

function firstName(user: ShellUser) {
  const seed = user.name ?? (user.email ? user.email.split('@')[0] : null) ?? 'there';
  return seed.split(' ')[0];
}

function greetingFor(user: ShellUser) {
  const hour = new Date().getUTCHours();
  if (hour < 5) return 'Burning the midnight oil';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
