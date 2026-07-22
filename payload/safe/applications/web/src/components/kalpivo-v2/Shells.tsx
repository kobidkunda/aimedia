import type { ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Boxes,
  BriefcaseBusiness,
  CircleDollarSign,
  CreditCard,
  Database,
  Folder,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Megaphone,
  Plus,
  Search,
  Server,
  Settings,
  Shield,
  Sparkles,
  Users,
  Wand2,
  Workflow,
} from 'lucide-react';
import { KalpivoWordmark } from './Brand';

const workspaceNav = [
  ['Home', Home], ['Create', Plus], ['Projects', Folder], ['Assets', ImageIcon], ['Templates', LayoutGrid],
  ['Brand Kit', Sparkles], ['Analytics', BarChart3], ['Jobs', BriefcaseBusiness], ['Billing', CreditCard], ['Help', Shield],
] as const;

const adminNav = [
  ['Overview', Home], ['Workspaces', Boxes], ['Users', Users], ['Projects', Folder], ['Jobs', BriefcaseBusiness],
  ['Billing', CreditCard], ['Providers', Database], ['Models', Sparkles], ['Routing', Workflow], ['Storage', Server],
  ['Security', Shield], ['Settings', Settings], ['Audit Logs', Activity],
] as const;

export function PublicFrame({ children, active = '' }: { children: ReactNode; active?: string }) {
  const links = ['Products', 'Solutions', 'Models', 'Templates', 'Tools', 'Pricing'];
  return (
    <div className="kv2-public-frame">
      <header className="kv2-public-nav">
        <a href="/" className="kv2-public-nav__brand"><KalpivoWordmark /></a>
        <nav aria-label="Primary navigation">
          {links.map((link) => <a key={link} className={active.toLowerCase() === link.toLowerCase() ? 'is-active' : ''} href="#">{link}</a>)}
        </nav>
        <div className="kv2-public-nav__actions"><a href="#">Sign in</a><a className="kv2-button kv2-button--spectrum" href="#">Start creating <span>→</span></a></div>
      </header>
      {children}
    </div>
  );
}

export function WorkspaceFrame({ children, active = 'Home' }: { children: ReactNode; active?: string }) {
  return (
    <div className="kv2-app-frame">
      <aside className="kv2-sidebar">
        <KalpivoWordmark />
        <nav aria-label="Workspace navigation">
          {workspaceNav.map(([label, Icon]) => <a key={label} className={active === label ? 'is-active' : ''} href="#"><Icon size={17}/><span>{label}</span></a>)}
        </nav>
        <div className="kv2-upgrade-card"><Sparkles size={22}/><strong>Unlock more power</strong><p>Upgrade for premium models, higher limits and team controls.</p><button type="button">Upgrade plan</button></div>
        <div className="kv2-workspace-chip"><span>K</span><div><strong>Kalpivo Studio</strong><small>Team workspace</small></div></div>
      </aside>
      <div className="kv2-app-main">
        <TopBar />
        <main>{children}</main>
      </div>
    </div>
  );
}

export function AdminFrame({ children, active = 'Overview' }: { children: ReactNode; active?: string }) {
  return (
    <div className="kv2-app-frame kv2-app-frame--admin">
      <aside className="kv2-sidebar">
        <KalpivoWordmark />
        <nav aria-label="Admin navigation">
          {adminNav.map(([label, Icon]) => <a key={label} className={active === label ? 'is-active' : ''} href="#"><Icon size={17}/><span>{label}</span></a>)}
        </nav>
        <div className="kv2-status-card"><span className="kv2-status-dot"/><strong>System status</strong><p>All systems operational</p><button type="button">View status page</button></div>
        <div className="kv2-workspace-chip"><span>K</span><div><strong>Kalpivo Studio</strong><small>Admin workspace</small></div></div>
      </aside>
      <div className="kv2-app-main">
        <TopBar admin />
        <main>{children}</main>
      </div>
    </div>
  );
}

function TopBar({ admin = false }: { admin?: boolean }) {
  return (
    <header className="kv2-topbar">
      <label className="kv2-search"><Search size={17}/><input aria-label="Search" placeholder={admin ? 'Search users, jobs, providers, and more…' : 'Search projects, assets, templates…'} /><kbd>⌘ K</kbd></label>
      <div className="kv2-topbar__right">
        {admin ? <button className="kv2-environment" type="button"><span/>Production</button> : <button className="kv2-workspace-select" type="button"><span>K</span>Kalpivo Studio</button>}
        <button className="kv2-icon-button" type="button" aria-label="Notifications"><Bell size={18}/><em>3</em></button>
        <div className="kv2-profile"><div className="kv2-avatar">AM</div><div><strong>Alex Morgan</strong><small>{admin ? 'Admin' : 'Owner'}</small></div></div>
      </div>
    </header>
  );
}

export const publicActiveForScreen: Record<string, string> = {
  home: '', features: 'Products', 'product-ads': 'Products', models: 'Models', templates: 'Templates', tools: 'Tools', pricing: 'Pricing', ecommerce: 'Solutions', customers: 'Solutions', enterprise: 'Solutions',
};

export const workspaceActiveForScreen: Record<string, string> = {
  home: 'Home', create: 'Create', projects: 'Projects', assets: 'Assets', 'image-studio': 'Create', 'video-studio': 'Create', 'product-ad': 'Create', templates: 'Templates', analytics: 'Analytics', billing: 'Billing',
};

export const adminActiveForScreen: Record<string, string> = {
  overview: 'Overview', users: 'Users', workspaces: 'Workspaces', providers: 'Providers', models: 'Models', routing: 'Routing', 'jobs-queues': 'Jobs', revenue: 'Billing', trust: 'Security', infrastructure: 'Security',
};
