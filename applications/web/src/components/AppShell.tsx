'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  Home,
  Sparkles,
  Workflow,
  FileVideo2,
  Layout,
  Gauge,
  Activity,
  Users,
  PlugZap,
  ShieldCheck,
  FileText,
  CreditCard,
  Settings,
  HelpCircle,
  Bell,
  Search,
  ChevronDown,
  PanelLeftClose,
  MoreHorizontal
} from 'lucide-react';

import type { ShellData } from '../lib/route-data';

type NavItem = {
  label: string;
  href: string;
  icon: any;
};

const userNav: NavItem[] = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Create', href: '/create', icon: Sparkles },
  { label: 'Projects', href: '/projects', icon: Workflow },
  { label: 'Assets', href: '/assets', icon: FileVideo2 },
  { label: 'Templates', href: '/templates', icon: Layout },
  { label: 'Brand', href: '/brand-kits', icon: Layout },
  { label: 'Tools', href: '/tools', icon: PlugZap },
];

const secondaryNav: NavItem[] = [
  { label: 'Billing', href: '/billing', icon: CreditCard },
  { label: 'Settings', href: '/settings', icon: Settings },
  { label: 'Help', href: '/help', icon: HelpCircle },
];

const adminNav: NavItem[] = [
  { label: 'Overview', href: '/admin', icon: Gauge },
  { label: 'Live Ops', href: '/admin/live', icon: Activity },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Providers', href: '/admin/providers', icon: PlugZap },
  { label: 'Models', href: '/admin/models', icon: Sparkles },
  { label: 'Pricing', href: '/admin/pricing', icon: CreditCard },
  { label: 'Moderation', href: '/admin/moderation', icon: ShieldCheck },
  { label: 'Audit Log', href: '/admin/audit-log', icon: FileText },
];

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand" aria-label="Lunexa" style={{ display: 'inline-flex', alignItems: 'center', gap: '11px', minWidth: '132px' }}>
      <span className="brandMark" aria-hidden="true" style={{ width: '31px', height: '31px', position: 'relative', display: 'inline-grid', placeItems: 'center', transform: 'rotate(30deg)' }}>
        <i style={{ position: 'absolute', width: '17px', height: '17px', border: '4px solid var(--primary)', borderRadius: '3px', transform: 'translate(-6px, -4px)', opacity: 0.96 }} />
        <i style={{ position: 'absolute', width: '17px', height: '17px', border: '4px solid #745dff', borderRadius: '3px', transform: 'translate(5px, -3px)', opacity: 0.82 }} />
        <i style={{ position: 'absolute', width: '17px', height: '17px', border: '4px solid #3f4cdb', borderRadius: '3px', transform: 'translate(0, 6px)', opacity: 0.88 }} />
      </span>
      {!compact && <span className="brandWord" style={{ fontSize: '22px', fontWeight: 600, letterSpacing: '-1px' }}>ISS</span>}
    </div>
  );
}

export function WorkspaceShell({ data, children }: { data: ShellData; children: ReactNode }) {
  const pathname = usePathname() ?? '';
  return (
    <div className="appShell">
      <aside className="sidebar">
        <Brand />
        <nav className="sideNav">
          {userNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`sideLink ${active ? 'active' : ''}`}>
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        <div style={{ margin: '15px 0 5px 12px', fontSize: '11px', fontWeight: 600, color: 'var(--muted)' }}>ACCOUNT</div>
        <nav className="sideNav">
          {secondaryNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={`sideLink ${active ? 'active' : ''}`}>
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebarBottom">
          <div className="helpCard">
            <span>?</span>
            <div>
              <strong>Need help?</strong>
              <small>Visit our Help Center</small>
            </div>
          </div>
          <div className="planCard">
            <div>
              <strong>Growth Plan</strong>
              <span>Manage</span>
            </div>
            <p className="tabular" style={{ fontFeatureSettings: '"tnum"', letterSpacing: '-0.35px' }}>
              {data.credits} credits
            </p>
            <div className="progress">
              <i style={{ width: '60%' }} />
            </div>
            <small>{data.activeJobs} jobs active</small>
            <Link href="/billing" className="button buttonPrimary buttonSmall" style={{ textDecoration: 'none' }}>
              Upgrade plan
            </Link>
          </div>
          <button className="collapseButton">
            <PanelLeftClose size={16} /> Collapse
          </button>
        </div>
      </aside>
      <main className="appMain">
        <div className="meshBackdrop" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <header className="topbar">
          <div className="workspace-switcher" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 500 }}>Workspace:</span>
            <select
              style={{
                border: '1px solid var(--hairline)',
                borderRadius: '8px',
                padding: '4px 8px',
                fontSize: '12px',
                background: 'rgba(255,255,255,0.7)',
                outline: 'none',
              }}
              defaultValue={data.workspaces[0]?.id ?? 'personal'}
            >
              {data.workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.name}
                </option>
              ))}
            </select>
          </div>

          <div className="topActions">
            <label className="topSearch">
              <Search size={15} />
              <input aria-label="Global search" placeholder="Search workspace…" />
              <kbd>⌘ K</kbd>
            </label>
            <button className="notification">
              <Bell size={18} />
              {data.unreadNotifications > 0 && <span>{data.unreadNotifications}</span>}
            </button>
            <div className="avatar">{data.user.name.slice(0, 2).toUpperCase()}</div>
            <details style={{ position: 'relative', cursor: 'pointer' }}>
              <summary style={{ listStyle: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 500 }}>
                {data.user.name} <ChevronDown size={14} />
              </summary>
              <div style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: '8px',
                background: '#fff',
                border: '1px solid var(--hairline)',
                borderRadius: '8px',
                boxShadow: 'var(--shadow-2)',
                padding: '8px',
                minWidth: '150px',
                zIndex: 50,
                display: 'grid',
                gap: '6px'
              }}>
                <span style={{ fontSize: '11px', color: 'var(--muted)', padding: '0 4px' }}>{data.user.email}</span>
                <Link href="/settings" style={{ fontSize: '12px', padding: '4px', color: 'var(--ink)' }}>Profile</Link>
                <Link href="/login?logout=1" style={{ fontSize: '12px', padding: '4px', color: 'var(--ruby)' }}>Sign out</Link>
              </div>
            </details>
          </div>
        </header>

        <div className="pageCanvas">{children}</div>
      </main>
    </div>
  );
}

export function AdminShell({ data, children }: { data: ShellData; children: ReactNode }) {
  const pathname = usePathname() ?? '';
  return (
    <div className="appShell">
      <aside className="sidebar">
        <Brand />
        <span className="adminLabel">ADMIN</span>
        <nav className="sideNav">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`sideLink ${active ? 'active' : ''}`}>
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebarBottom">
          <Link href="/dashboard" className="sideLink" style={{ borderTop: '1px solid var(--hairline)', paddingTop: '12px' }}>
            <span>Back to Workspace</span>
          </Link>
        </div>
      </aside>
      <main className="appMain">
        <div className="meshBackdrop" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <header className="topbar">
          <span style={{ fontSize: '11px', color: 'var(--muted)', background: '#efedff', padding: '4px 8px', borderRadius: '4px', fontWeight: 600 }}>
            ADMIN CONTROLS
          </span>
          <div className="topActions">
            <div className="avatar">AD</div>
            <details style={{ position: 'relative', cursor: 'pointer' }}>
              <summary style={{ listStyle: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 500 }}>
                {data.user.name} <ChevronDown size={14} />
              </summary>
              <div style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: '8px',
                background: '#fff',
                border: '1px solid var(--hairline)',
                borderRadius: '8px',
                boxShadow: 'var(--shadow-2)',
                padding: '8px',
                minWidth: '150px',
                zIndex: 50,
                display: 'grid',
                gap: '6px'
              }}>
                <span style={{ fontSize: '11px', color: 'var(--muted)', padding: '0 4px' }}>{data.user.email}</span>
                <Link href="/dashboard" style={{ fontSize: '12px', padding: '4px', color: 'var(--ink)' }}>Workspace</Link>
                <Link href="/login?logout=1" style={{ fontSize: '12px', padding: '4px', color: 'var(--ruby)' }}>Sign out</Link>
              </div>
            </details>
          </div>
        </header>

        <div className="pageCanvas">{children}</div>
      </main>
    </div>
  );
}
