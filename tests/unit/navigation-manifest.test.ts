import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Stage 00 / P0-002: no navigation item may point to a missing, placeholder,
 * or unimplemented route. Every shell nav target must resolve to a real page
 * module so released surfaces never dead-end.
 */

const APP = resolve(process.cwd(), 'applications/web/src/app');

function pageExists(href: string): boolean {
  const clean = href.replace(/^\//, '');
  const appClean = clean.startsWith('app') ? clean.substring(3).replace(/^\//, '') : clean;
  const candidates = [
    resolve(APP, `(app)/app/${appClean || 'page'}/page.tsx`),
    resolve(APP, `(app)/app/${appClean}/page.tsx`),
    resolve(APP, `(app)/${appClean || 'page'}/page.tsx`),
    resolve(APP, `(app)/${appClean}/page.tsx`),
    resolve(APP, `(auth)/${clean}/page.tsx`),
    resolve(APP, `(admin)/${clean}/page.tsx`),
    resolve(APP, `(public)/${clean}/page.tsx`),
    resolve(APP, `${clean}/page.tsx`),
  ];
  return candidates.some((path) => existsSync(path));
}

describe('shell navigation integrity', () => {
  const customerShell = readFileSync(resolve(process.cwd(), 'applications/web/src/components/shells/CustomerShell.tsx'), 'utf8');
  const adminShell = readFileSync(resolve(process.cwd(), 'applications/web/src/components/shells/AdminShell.tsx'), 'utf8');
  const publicShell = readFileSync(resolve(process.cwd(), 'applications/web/src/components/shells/PublicShell.tsx'), 'utf8');
  const publicNavigation = readFileSync(resolve(process.cwd(), 'applications/web/src/data/public-navigation.ts'), 'utf8');
  const publicNavigationHrefs = Array.from(
    publicNavigation.matchAll(/href:\s*'([^']+)'/g),
    (match) => match[1],
  );

  const hrefs = [
    ...Array.from(customerShell.matchAll(/href:\s*'([^']+)'/g)).map((m) => m[1]),
    ...Array.from(adminShell.matchAll(/href:\s*'([^']+)'/g)).map((m) => m[1]),
    ...Array.from(publicShell.matchAll(/href:\s*'([^']+)'/g)).map((m) => m[1]),
  ];
  const uniqueHrefs = Array.from(new Set(hrefs)).filter((href) => href.startsWith('/') && !href.startsWith('/api') && !href.includes('$'));

  it('defines at least the core navigation surface', () => {
    expect(uniqueHrefs.length).toBeGreaterThan(15);
  });

  it.each(uniqueHrefs)('navigates to a real page for %s', (href) => {
    expect(pageExists(href), `navigation target ${href} has no page module`).toBe(true);
  });

  it('does not ship a placeholder brand label', () => {
    expect(customerShell).not.toContain('aria-label="Lunexa"');
    expect(customerShell).not.toContain('>Lunexa<');
  });

  it('uses the canonical Kalpivo public navigation, including Tools', () => {
    expect(publicNavigation).toContain("{ label: 'Tools', href: '/tools' }");
    expect(publicShell).toContain("from '@/data/public-navigation';");
    expect(publicShell).toContain('<PublicNavigationLinks items={publicNavigation} />');
  });

  it.each(publicNavigationHrefs)('defines a public page for %s', (href) => {
    expect(pageExists(href), `public navigation target ${href} has no page module`).toBe(true);
  });

  it('keeps the mobile public navigation keyboard-contained and reversible', () => {
    expect(publicShell).toContain("'use client';");
    expect(publicShell).toContain('aria-modal="true"');
    expect(publicShell).toContain('onKeyDown={handleMobileMenuKeyDown}');
    expect(publicShell).toContain('mobileMenuTriggerRef');
    expect(publicShell).toContain('shouldRestoreMobileMenuFocus');
    expect(publicShell).toContain("event.key === 'Escape'");
  });
});
