'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { BrandMark } from '@/components/brand/BrandMark';
import { KALPIVO_BRAND } from '@/lib/brand-config';

const PRIMARY_NAV: Array<[label: string, href: string]> = [
  ['Product', '/features'],
  ['Solutions', '/solutions'],
  ['Models', '/models'],
  ['Templates', '/templates'],
  ['Tools', '/tools'],
  ['Pricing', '/pricing'],
  ['Resources', '/resources'],
];

const FOOTER_GROUPS: Array<{
  heading: string;
  links: Array<[label: string, href: string]>;
}> = [
  {
    heading: 'Product',
    links: [
      ['Features', '/features'],
      ['Models', '/models'],
      ['Pricing', '/pricing'],
      ['Templates', '/templates'],
      ['Tools', '/tools'],
      ['Integrations', '/integrations'],
    ],
  },
  {
    heading: 'Solutions',
    links: [
      ['Ecommerce', '/solutions/ecommerce'],
      ['Agencies', '/solutions/agencies'],
      ['Creators', '/solutions/creators'],
      ['Marketing teams', '/solutions/marketing'],
      ['Local business', '/solutions/local-business'],
      ['Enterprise', '/enterprise'],
    ],
  },
  {
    heading: 'Resources',
    links: [
      ['Guides', '/resources'],
      ['Journal', '/blog'],
      ['Customers', '/customers'],
      ['Status', '/status'],
      ['Trust', '/trust'],
      ['Help center', '/help'],
    ],
  },
  {
    heading: 'Company',
    links: [
      ['About', '/about'],
      ['Careers', '/about#careers'],
      ['Contact', '/contact'],
      ['Press', '/about#press'],
    ],
  },
  {
    heading: 'Legal',
    links: [
      ['Privacy', '/privacy'],
      ['Terms', '/terms'],
      ['Acceptable use', '/acceptable-use'],
      ['Copyright', '/copyright'],
      ['Refund policy', '/refund'],
    ],
  },
];

export interface PublicShellProps {
  children: ReactNode;
  /** Display variant for the marketing hero mesh. */
  mesh?: boolean;
  /** Hide the navigation bar (e.g. on full-screen landing pages). */
  bare?: boolean;
}

/**
 * PublicShell — the canonical shell for the public website (marketing,
 * pricing, blog, legal). Provides a transparent-on-top navigation that
 * becomes solid white after scroll, an accessible mobile sheet, and the
 * production footer used across all public pages.
 */
export function PublicShell({ children, mesh = false, bare = false }: PublicShellProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className={`publicShell${mesh ? ' publicShell--mesh' : ''}`}>
      <header
        className={`publicNav${scrolled ? ' publicNav--solid' : ''}`}
        data-bare={bare || undefined}
      >
        <div className="publicNav__inner">
          <Link href="/" aria-label={`${KALPIVO_BRAND.name} home`} className="publicNav__brand">
            <BrandMark variant="auto" size="md" />
          </Link>
          <nav aria-label="Primary" className="publicNav__links">
            {PRIMARY_NAV.map(([label, href]) => (
              <Link key={href} href={href} className="publicNav__link">
                {label}
              </Link>
            ))}
          </nav>
          <div className="publicNav__actions">
            <Link href="/login" className="ui-link-btn ui-link-btn--ghost publicNav__signin">
              Sign in
            </Link>
            <Link href="/signup" className="ui-link-btn ui-link-btn--primary">
              Start creating
            </Link>
            <button
              type="button"
              className="ui-icon-btn ui-icon-btn--ghost publicNav__menuButton"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {mesh && (
        <div className="publicShell__mesh" aria-hidden="true">
          <div className="ui-mesh" />
          <div className="ui-mesh__veil" />
        </div>
      )}

      <main id="content" className="publicShell__main">
        {children}
      </main>

      {mobileOpen && (
        <div className="publicSheet" role="dialog" aria-label="Site navigation">
          <nav aria-label="Mobile primary">
            {PRIMARY_NAV.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="publicSheet__link"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            <hr className="ui-menu__separator" />
            <Link href="/login" className="publicSheet__link" onClick={() => setMobileOpen(false)}>
              Sign in
            </Link>
            <Link
              href="/signup"
              className="ui-btn ui-btn--primary ui-btn--md ui-btn--block"
              onClick={() => setMobileOpen(false)}
            >
              Start creating
            </Link>
          </nav>
        </div>
      )}

      <footer className="publicFooter">
        <div className="publicFooter__inner">
          <div className="publicFooter__brand">
            <BrandMark variant="auto" size="lg" showWordmark />
            <p>{KALPIVO_BRAND.description}</p>
            <span className="ui-eyebrow ui-eyebrow--muted">Status</span>
            <span className="ui-badge ui-badge--good" aria-label="All systems operational">
              <span className="ui-pill__dot" /> All systems operational
            </span>
          </div>
          <div className="publicFooter__columns">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.heading} className="publicFooter__column">
                <strong>{group.heading}</strong>
                {group.links.map(([label, href]) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="publicFooter__bottom">
          <small>(c) {new Date().getFullYear()} {KALPIVO_BRAND.name}. Crafted with care.</small>
          <small>SOC 2 Type II. GDPR ready. Built for creative teams.</small>
        </div>
      </footer>
    </div>
  );
}
