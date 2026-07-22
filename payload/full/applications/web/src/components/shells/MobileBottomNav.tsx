'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Folder, ImageIcon, LayoutGrid, Library, Sparkles } from 'lucide-react';

const ITEMS = [
  { href: '/app', label: 'Home', icon: LayoutGrid },
  { href: '/app/create', label: 'Create', icon: Sparkles },
  { href: '/app/projects', label: 'Projects', icon: Folder },
  { href: '/app/assets', label: 'Assets', icon: ImageIcon },
  { href: '/app/jobs', label: 'More', icon: Library },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="customerShell__bottomNav" aria-label="Primary mobile navigation">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/app' ? pathname === '/app' : pathname?.startsWith(item.href);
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
  );
}
