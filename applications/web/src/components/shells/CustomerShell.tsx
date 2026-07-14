'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  ChevronsLeft,
  Command,
  CreditCard,
  Folder,
  HelpCircle,
  Image as ImageIcon,
  LayoutGrid,
  Library,
  Mic,
  PaintBucket,
  Plus,
  Settings,
  Shapes,
  ShoppingBag,
  Sparkles,
  User,
  Users,
  Wand2,
} from 'lucide-react';

import { BrandMark } from '@/components/brand/BrandMark';
import { CreditDisplay } from '@/components/customer/CreditDisplay';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
  badge?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', href: '/app', icon: LayoutGrid },
  { label: 'Create', href: '/app/create', icon: Sparkles, badge: 'New' },
  { label: 'Projects', href: '/app/projects', icon: Folder },
  { label: 'Assets', href: '/app/assets', icon: ImageIcon },
  { label: 'Templates', href: '/app/templates', icon: Shapes },
  { label: 'Brand', href: '/app/brand', icon: PaintBucket },
  { label: 'Tools', href: '/app/tools', icon: Wand2 },
  { label: 'Analytics', href: '/app/analytics', icon: BarChart3 },
];

const SECONDARY_NAV: NavItem[] = [
  { label: 'Jobs', href: '/app/jobs', icon: ChevronsLeft },
  { label: 'Exports', href: '/app/exports', icon: Library },
  { label: 'Products', href: '/app/products', icon: ShoppingBag },
  { label: 'Characters', href: '/app/characters', icon: User },
  { label: 'Voices', href: '/app/voices', icon: Mic },
  { label: 'Team', href: '/app/team', icon: Users },
];

const ACCOUNT_NAV: NavItem[] = [
  { label: 'Billing', href: '/app/billing', icon: CreditCard },
  { label: 'Notifications', href: '/app/notifications', icon: Bell },
  { label: 'Settings', href: '/app/settings', icon: Settings },
  { label: 'Help', href: '/app/help', icon: HelpCircle },
];

const MOBILE_NAV: NavItem[] = [
  { label: 'Home', href: '/app', icon: LayoutGrid },
  { label: 'Create', href: '/app/create', icon: Sparkles },
  { label: 'Projects', href: '/app/projects', icon: Folder },
  { label: 'Assets', href: '/app/assets', icon: ImageIcon },
  { label: 'More', href: '/app/jobs', icon: Library },
];

export interface CustomerShellProps {
  children: ReactNode;
  /** Page heading rendered in the topbar. */
  title?: string;
  /** Optional subtitle / breadcrumb context for the topbar. */
  subtitle?: string;
  /** Topbar actions (right side). */
  actions?: ReactNode;
}

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === '/app') return pathname === '/app';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function CustomerShell({ children, title, subtitle, actions }: CustomerShellProps) {
  const pathname = usePathname();

  return (
    <div className="customerShell">
      <a className="customerShell__skip" href="#content">
        Skip to content
      </a>

      <aside className="customerShell__sidebar" aria-label="Workspace navigation">
        <div className="customerShell__sidebarHead">
          <Link href="/app" className="customerShell__brandLink">
            <BrandMark variant="auto" size="md" />
          </Link>
          <button type="button" className="ui-icon-btn ui-icon-btn--ghost customerShell__collapse" aria-label="Collapse sidebar">
            <ChevronsLeft size={16} />
          </button>
        </div>

        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md ui-btn--block customerShell__create">
          <Plus size={16} aria-hidden="true" />
          Create
        </Link>

        <nav aria-label="Primary workspace" className="customerShell__nav">
          <span className="customerShell__navHeading">Workspace</span>
          {PRIMARY_NAV.map((item) => {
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
                {item.badge && <span className="ui-badge ui-badge--accent customerShell__navBadge">{item.badge}</span>}
              </Link>
            );
          })}

          <span className="customerShell__navHeading">Libraries</span>
          {SECONDARY_NAV.map((item) => {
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
        </nav>

        <div className="customerShell__sidebarFoot">
          <nav aria-label="Account" className="customerShell__nav">
            <span className="customerShell__navHeading">Account</span>
            {ACCOUNT_NAV.map((item) => {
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
          </nav>
          <CreditDisplay />
        </div>
      </aside>

      <div className="customerShell__column">
        <header className="customerShell__topbar">
          <div className="customerShell__topbarHead">
            {title && <h1 className="customerShell__title ui-title">{title}</h1>}
            {subtitle && <span className="customerShell__subtitle ui-muted">{subtitle}</span>}
          </div>
          <div className="customerShell__topbarActions">
            <button type="button" className="ui-icon-btn ui-icon-btn--ghost customerShell__command" aria-label="Open command menu">
              <Command size={18} />
            </button>
            <CreditDisplay compact />
            <Link href="/app/notifications" className="ui-icon-btn ui-icon-btn--ghost" aria-label="Notifications">
              <Bell size={18} />
            </Link>
            <Link href="/app/settings" className="customerShell__avatar" aria-label="Account menu">
              AM
            </Link>
            {actions}
          </div>
        </header>

        <main id="content" className="customerShell__main">
          {children}
        </main>

        <nav className="customerShell__bottomNav" aria-label="Primary mobile navigation">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`customerShell__bottomItem${active ? ' customerShell__bottomItem--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
