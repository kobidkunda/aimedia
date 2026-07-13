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
  const candidates = [
    resolve(APP, `(dashboard)/${clean}/page.tsx`),
    resolve(APP, `(admin)/${clean}/page.tsx`),
    resolve(APP, `(public)/${clean}/page.tsx`),
    resolve(APP, `${clean}/page.tsx`),
  ];
  return candidates.some((path) => existsSync(path));
}

describe('shell navigation integrity', () => {
  const appShell = readFileSync(resolve(process.cwd(), 'applications/web/src/components/AppShell.tsx'), 'utf8');
  const hrefs = Array.from(appShell.matchAll(/href:\s*'([^']+)'/g)).map((m) => m[1]);
  const uniqueHrefs = Array.from(new Set(hrefs)).filter((href) => href.startsWith('/'));

  it('defines at least the core navigation surface', () => {
    expect(uniqueHrefs.length).toBeGreaterThan(8);
  });

  it.each(uniqueHrefs)('navigates to a real page for %s', (href) => {
    expect(pageExists(href), `navigation target ${href} has no page module`).toBe(true);
  });

  it('does not ship a placeholder brand label', () => {
    expect(appShell).not.toContain('aria-label="Lunexa"');
    expect(appShell).not.toContain('>Lunexa<');
  });
});
