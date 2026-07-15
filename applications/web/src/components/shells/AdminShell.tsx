'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  Activity,
  AlertOctagon,
  BarChart3,
  Bell,
  Boxes,
  Building2,
  CalendarRange,
  ChevronsLeft,
  CircleDollarSign,
  ClipboardList,
  Cloud,
  Coins,
  Database,
  FileText,
  Gavel,
  Globe,
  KeyRound,
  LayoutGrid,
  LineChart,
  ListChecks,
  Mail,
  Megaphone,
  PackageCheck,
  Percent,
  Plug,
  Receipt,
  RefreshCcw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Store,
  Tag,
  TicketCheck,
  Users,
  Workflow,
  Wrench,
} from 'lucide-react';

import { BrandMark } from '@/components/brand/BrandMark';

interface AdminGroup {
  heading: string;
  items: Array<{ label: string; href: string; icon: React.ComponentType<{ size?: number }> }>;
}

const NAV_GROUPS: AdminGroup[] = [
  {
    heading: 'Overview',
    items: [
      { label: 'Overview', href: '/admin', icon: LayoutGrid },
      { label: 'Live operations', href: '/admin/live', icon: Workflow },
      { label: 'Audit log', href: '/admin/audit-log', icon: ClipboardList },
    ],
  },
  {
    heading: 'People',
    items: [
      { label: 'Users', href: '/admin/users', icon: Users },
      { label: 'Workspaces', href: '/admin/workspaces', icon: Building2 },
      { label: 'Roles', href: '/admin/roles', icon: KeyRound },
      { label: 'Invitations', href: '/admin/invitations', icon: Mail },
    ],
  },
  {
    heading: 'AI operations',
    items: [
      { label: 'Jobs', href: '/admin/jobs', icon: ListChecks },
      { label: 'Queues', href: '/admin/queues', icon: Boxes },
      { label: 'Workers', href: '/admin/workers', icon: Wrench },
      { label: 'Routing', href: '/admin/routing', icon: Sliders },
      { label: 'Providers', href: '/admin/providers', icon: Plug },
      { label: 'Models', href: '/admin/models', icon: PackageCheck },
    ],
  },
  {
    heading: 'Business',
    items: [
      { label: 'Plans', href: '/admin/plans', icon: Tag },
      { label: 'Subscriptions', href: '/admin/subscriptions', icon: RefreshCcw },
      { label: 'Credits', href: '/admin/credits', icon: Coins },
      { label: 'Payments', href: '/admin/payments', icon: CircleDollarSign },
      { label: 'Invoices', href: '/admin/invoices', icon: Receipt },
      { label: 'Refunds', href: '/admin/refunds', icon: Percent },
      { label: 'Reconciliation', href: '/admin/reconciliation', icon: FileText },
      { label: 'Pricing', href: '/admin/pricing', icon: ShoppingBag },
    ],
  },
  {
    heading: 'Content & media',
    items: [
      { label: 'Projects', href: '/admin/projects', icon: FolderIconStub },
      { label: 'Media', href: '/admin/media', icon: Store },
      { label: 'Storage', href: '/admin/storage', icon: Database },
      { label: 'Templates', href: '/admin/templates', icon: Tag },
      { label: 'CMS', href: '/admin/cms', icon: FileText },
      { label: 'SEO', href: '/admin/seo', icon: Globe },
    ],
  },
  {
    heading: 'Trust & support',
    items: [
      { label: 'Moderation', href: '/admin/moderation', icon: Gavel },
      { label: 'Support', href: '/admin/support', icon: TicketCheck },
      { label: 'Abuse', href: '/admin/abuse', icon: AlertOctagon },
      { label: 'Appeals', href: '/admin/appeals', icon: CalendarRange },
      { label: 'Security', href: '/admin/security', icon: ShieldCheck },
      { label: 'Compliance', href: '/admin/compliance', icon: ClipboardList },
    ],
  },
  {
    heading: 'Growth',
    items: [
      { label: 'Analytics', href: '/admin/analytics', icon: LineChart },
      { label: 'Promotions', href: '/admin/promotions', icon: Megaphone },
      { label: 'Referrals', href: '/admin/referrals', icon: Send },
      { label: 'Affiliates', href: '/admin/affiliates', icon: Percent },
      { label: 'Notifications', href: '/admin/notifications', icon: Bell },
    ],
  },
  {
    heading: 'Platform',
    items: [
      { label: 'API', href: '/admin/api', icon: Plug },
      { label: 'Webhooks', href: '/admin/webhooks', icon: Send },
      { label: 'Service status', href: '/admin/status', icon: Activity },
      { label: 'Infrastructure', href: '/admin/infrastructure', icon: Cloud },
      { label: 'Backups', href: '/admin/backups', icon: Database },
      { label: 'Incidents', href: '/admin/incidents', icon: AlertOctagon },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

// Folder icon stub used inside the content/media group to avoid icon drift.
function FolderIconStub({ size = 17 }: { size?: number }) {
  return <BarChart3 size={size} aria-hidden="true" />;
}

export interface AdminShellProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  environment?: 'production' | 'staging' | 'development';
}

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === '/admin') return pathname === '/admin';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  children,
  title,
  subtitle,
  actions,
  environment = 'production',
}: AdminShellProps) {
  const pathname = usePathname();
  const envTone = environment === 'production' ? 'good' : environment === 'staging' ? 'warn' : 'info';

  return (
    <div className="adminShell">
      <a className="adminShell__skip" href="#content">
        Skip to content
      </a>

      <aside className="adminShell__sidebar" aria-label="Admin navigation">
        <div className="adminShell__sidebarHead">
          <Link href="/admin" className="adminShell__brandLink">
            <BrandMark variant="auto" size="md" />
            <span className="ui-plan-badge adminShell__env">Admin</span>
          </Link>
          <button type="button" className="ui-icon-btn ui-icon-btn--ghost adminShell__collapse" aria-label="Collapse sidebar">
            <ChevronsLeft size={16} />
          </button>
        </div>

        <label className="adminShell__search">
          <Search size={15} aria-hidden="true" />
          <input aria-label="Search admin" placeholder="Search users, jobs, providers..." />
          <kbd>⌘K</kbd>
        </label>

        <nav aria-label="Admin sections" className="adminShell__nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="adminShell__navGroup">
              <span className="customerShell__navHeading">{group.heading}</span>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`customerShell__navItem${active ? ' customerShell__navItem--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="adminShell__column">
        <header className="adminShell__topbar">
          <div className="adminShell__topbarHead">
            <span className={`ui-badge ui-badge--${envTone}`} aria-label={`Environment: ${environment}`}>
              <span className="ui-pill__dot" /> {environment.toUpperCase()}
            </span>
            {title && <h1 className="ui-title adminShell__title">{title}</h1>}
            {subtitle && <span className="ui-muted adminShell__subtitle">{subtitle}</span>}
          </div>
          <div className="adminShell__topbarActions">
            <Link href="/admin/incidents" className="ui-btn ui-btn--ghost ui-btn--sm">
              Incidents
            </Link>
            <button type="button" className="ui-btn ui-btn--primary ui-btn--sm">
              Take action
            </button>
            {actions}
          </div>
        </header>

        <main id="content" className="adminShell__main">
          {children}
        </main>
      </div>
    </div>
  );
}
