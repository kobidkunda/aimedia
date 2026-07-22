'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { BrandMark } from '@/components/brand/BrandMark';
import { KALPIVO_BRAND } from '@/lib/brand-config';
import { publicNavigation, type PublicNavigationItem } from '@/data/public-navigation';
import { useRef } from 'react';

function PublicNavigationLinks({
  items,
  className = "publicNav__link",
  onNavigate,
}: {
  items: readonly PublicNavigationItem[];
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      {items.map(({ label, href }) => (
        <Link href={href} key={href} onClick={onNavigate} className={className}>
          {label}
        </Link>
      ))}
    </>
  );
}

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
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const shouldRestoreMobileMenuFocus = useRef(false);

  useEffect(() => {
    if (!mobileOpen) {
      if (shouldRestoreMobileMenuFocus.current) {
        mobileMenuTriggerRef.current?.focus();
        shouldRestoreMobileMenuFocus.current = false;
      }
      return;
    }

    const firstFocusable = mobileMenuRef.current?.querySelector<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    firstFocusable?.focus();
  }, [mobileOpen]);

  function closeMobileMenu() {
    shouldRestoreMobileMenuFocus.current = true;
    setMobileOpen(false);
  }

  function handleMobileMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMobileMenu();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusableElements = Array.from(
      mobileMenuRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements.at(-1);

    if (!firstElement || !lastElement) {
      return;
    }

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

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
            <PublicNavigationLinks items={publicNavigation} />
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
              ref={mobileMenuTriggerRef}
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
        <div
          ref={mobileMenuRef}
          className="publicSheet"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          onKeyDown={handleMobileMenuKeyDown}
        >
          <nav aria-label="Mobile primary">
            <PublicNavigationLinks
              items={publicNavigation}
              className="publicSheet__link"
              onNavigate={closeMobileMenu}
            />
            <hr className="ui-menu__separator" />
            <Link href="/login" className="publicSheet__link" onClick={closeMobileMenu}>
              Sign in
            </Link>
            <Link
              href="/signup"
              className="ui-btn ui-btn--primary ui-btn--md ui-btn--block"
              onClick={closeMobileMenu}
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
