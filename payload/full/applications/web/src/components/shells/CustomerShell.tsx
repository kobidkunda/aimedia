'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentType, ReactNode } from 'react';
import {
  BarChart3,
  ChevronsLeft,
  Command,
  CreditCard,
  Folder,
  HelpCircle,
  Image as ImageIcon,
  LayoutGrid,
  Library,
  Menu,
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
import { AccountMenu } from './AccountMenu';
import { GlobalCommandMenu } from './GlobalCommandMenu';
import { GlobalJobTray } from './GlobalJobTray';
import { NotificationCenter } from './NotificationCenter';

interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ size?: number }>;
  badge?: string;
}

const primaryNav: NavItem[] = [
  { label: 'Home', href: '/app', icon: LayoutGrid },
  { label: 'Create', href: '/app/create', icon: Sparkles, badge: 'New' },
  { label: 'Projects', href: '/app/projects', icon: Folder },
  { label: 'Assets', href: '/app/assets', icon: ImageIcon },
  { label: 'Templates', href: '/app/templates', icon: Shapes },
  { label: 'Brand', href: '/app/brand', icon: PaintBucket },
  { label: 'Tools', href: '/app/tools', icon: Wand2 },
  { label: 'Analytics', href: '/app/analytics', icon: BarChart3 },
];

const libraryNav: NavItem[] = [
  { label: 'Jobs', href: '/app/jobs', icon: Library },
  { label: 'Exports', href: '/app/exports', icon: ShoppingBag },
  { label: 'Products', href: '/app/products', icon: ShoppingBag },
  { label: 'Characters', href: '/app/characters', icon: User },
  { label: 'Voices', href: '/app/voices', icon: Mic },
  { label: 'Team', href: '/app/team', icon: Users },
];

const accountNav: NavItem[] = [
  { label: 'Billing', href: '/app/billing', icon: CreditCard },
  { label: 'Settings', href: '/app/settings', icon: Settings },
  { label: 'Help', href: '/app/help', icon: HelpCircle },
];

const mobileNav: NavItem[] = [
  { label: 'Home', href: '/app', icon: LayoutGrid },
  { label: 'Create', href: '/app/create', icon: Sparkles },
  { label: 'Projects', href: '/app/projects', icon: Folder },
  { label: 'Assets', href: '/app/assets', icon: ImageIcon },
  { label: 'Jobs', href: '/app/jobs', icon: Library },
];

export interface CustomerShellProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
}

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  return href === '/app' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationGroup({
  heading,
  items,
  pathname,
}: {
  heading: string;
  items: NavItem[];
  pathname: string | null;
}) {
  return (
    <nav aria-label={heading} className="customerShell__nav">
      <span className="customerShell__navHeading">{heading}</span>
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`customerShell__navItem${active ? ' customerShell__navItem--active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
            {item.badge && <span className="ui-badge ui-badge--accent customerShell__navBadge">{item.badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function CustomerShell({ children, title = 'Workspace', subtitle, actions }: CustomerShellProps) {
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
          <span className="customerShell__collapse" aria-hidden="true">
            <ChevronsLeft size={16} />
          </span>
        </div>

        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md ui-btn--block customerShell__create">
          <Plus size={16} aria-hidden="true" />
          Create
        </Link>

        <NavigationGroup heading="Workspace" items={primaryNav} pathname={pathname} />
        <NavigationGroup heading="Libraries" items={libraryNav} pathname={pathname} />

        <div className="customerShell__sidebarFoot">
          <NavigationGroup heading="Account" items={accountNav} pathname={pathname} />
          <CreditDisplay />
        </div>
      </aside>

      <div className="customerShell__column">
        <header className="customerShell__topbar">
          <div className="customerShell__topbarHead">
            <span className="customerShell__mobileToggle" aria-hidden="true">
              <Menu size={18} />
            </span>
            <h1 className="customerShell__title ui-title">{title}</h1>
            {subtitle && <span className="customerShell__subtitle ui-muted">{subtitle}</span>}
          </div>
          <div className="customerShell__topbarActions">
            <span className="customerShell__command" aria-hidden="true">
              <Command size={18} />
            </span>
            <GlobalJobTray />
            <CreditDisplay compact />
            <NotificationCenter />
            <AccountMenu />
            {actions}
          </div>
        </header>

        <GlobalCommandMenu />

        <main id="content" className="customerShell__main">
          {children}
        </main>

        <nav className="customerShell__bottomNav" aria-label="Primary mobile navigation">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`customerShell__bottomItem${active ? ' customerShell__bottomItem--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default CustomerShell;
