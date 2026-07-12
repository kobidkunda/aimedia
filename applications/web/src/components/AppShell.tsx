import Link from 'next/link';
import type { ReactNode } from 'react';

import { Badge, StatusPill } from '@iss/ui';

import type { ShellData } from '../lib/route-data';

type NavItem = {
  label: string;
  href: string;
};

const userNav: NavItem[] = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Create', href: '/create' },
  { label: 'Projects', href: '/projects' },
  { label: 'Assets', href: '/assets' },
  { label: 'Templates', href: '/templates' },
  { label: 'Brand', href: '/brand-kits' },
  { label: 'Tools', href: '/tools' },
];

const secondaryNav: NavItem[] = [
  { label: 'Billing', href: '/billing' },
  { label: 'Settings', href: '/settings' },
  { label: 'Help', href: '/help' },
];

const adminNav: NavItem[] = [
  { label: 'Overview', href: '/admin' },
  { label: 'Live Ops', href: '/admin/live' },
  { label: 'Users', href: '/admin/users' },
  { label: 'Providers', href: '/admin/providers' },
  { label: 'Models', href: '/admin/models' },
  { label: 'Pricing', href: '/admin/pricing' },
  { label: 'Moderation', href: '/admin/moderation' },
  { label: 'Audit Log', href: '/admin/audit-log' },
];

export function WorkspaceShell({ data, children }: { data: ShellData; children: ReactNode }) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar" aria-label="Workspace navigation">
        <Link href="/dashboard" className="app-brand" aria-label="ISS workspace home">
          <span>ISS</span>
          <strong>Workspace</strong>
        </Link>
        <nav className="app-nav" aria-label="Primary">
          {userNav.map((item) => (
            <Link key={item.href} href={item.href} className="app-nav__link">
              {item.label}
            </Link>
          ))}
        </nav>
        <nav className="app-nav app-nav--secondary" aria-label="Workspace settings">
          {secondaryNav.map((item) => (
            <Link key={item.href} href={item.href} className="app-nav__link">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="upgrade-callout" data-analytics-id="upgrade-contextual-shell">
          <span>Creator plan</span>
          <strong>Need longer exports?</strong>
          <Link href="/billing">Compare plans</Link>
        </div>
      </aside>
      <div className="app-main">
        <ShellHeader data={data} mode="workspace" />
        <main className="app-content" id="main-content">
          {children}
        </main>
      </div>
      <MobileNav items={userNav} />
    </div>
  );
}

export function AdminShell({ data, children }: { data: ShellData; children: ReactNode }) {
  return (
    <div className="app-shell app-shell--admin">
      <aside className="app-sidebar" aria-label="Admin navigation">
        <Link href="/admin" className="app-brand" aria-label="ISS admin home">
          <span>ISS</span>
          <strong>Admin</strong>
        </Link>
        <nav className="app-nav" aria-label="Admin">
          {adminNav.map((item) => (
            <Link key={item.href} href={item.href} className="app-nav__link">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/dashboard" className="app-sidebar__footer">
          Back to workspace
        </Link>
      </aside>
      <div className="app-main">
        <ShellHeader data={data} mode="admin" />
        <main className="app-content" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}

function ShellHeader({ data, mode }: { data: ShellData; mode: 'workspace' | 'admin' }) {
  const workspaceName = data.workspaces[0]?.name ?? 'Personal workspace';
  return (
    <header className="app-header">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="workspace-switcher">
        <label htmlFor="workspace-select" className="sr-only">
          Workspace
        </label>
        <select id="workspace-select" defaultValue={data.workspaces[0]?.id ?? 'personal'} aria-label="Workspace switcher">
          {data.workspaces.length ? (
            data.workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))
          ) : (
            <option value="personal">{workspaceName}</option>
          )}
        </select>
        <StatusPill tone={mode === 'admin' ? 'good' : 'info'}>
          {mode === 'admin' ? 'Operations healthy' : `${data.credits} credits`}
        </StatusPill>
      </div>
      <form className="global-search" role="search" action="/projects">
        <label htmlFor="global-search" className="sr-only">
          Search workspace
        </label>
        <input id="global-search" name="q" type="search" placeholder={mode === 'admin' ? 'Search operations' : 'Search workspace'} />
      </form>
      <div className="header-actions" aria-label="Account and activity">
        <Link href="/help" className="header-action" aria-label={`${data.unreadNotifications} unread notifications`}>
          Notifications <Badge tone={data.unreadNotifications > 0 ? 'accent' : 'neutral'}>{data.unreadNotifications}</Badge>
        </Link>
        <Link href="/create" className="header-action" aria-label={`${data.activeJobs} active jobs`}>
          Job tray <Badge tone={data.activeJobs > 0 ? 'info' : 'neutral'}>{data.activeJobs}</Badge>
        </Link>
        <details className="profile-menu">
          <summary>{data.user.name}</summary>
          <div className="profile-menu__panel">
            <span>{data.user.email}</span>
            <Link href="/settings">Profile settings</Link>
            <Link href="/login">Sign out</Link>
          </div>
        </details>
      </div>
    </header>
  );
}

function MobileNav({ items }: { items: NavItem[] }) {
  return (
    <nav className="mobile-nav" aria-label="Mobile primary">
      {items.slice(0, 5).map((item) => (
        <Link key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
