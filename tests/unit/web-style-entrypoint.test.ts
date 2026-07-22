import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const webRoot = resolve(process.cwd(), 'applications/web');

describe('web style entrypoint', () => {
  it('loads shared primitives and every owned application style layer from the root layout', async () => {
    const layout = await readFile(resolve(webRoot, 'src/app/layout.tsx'), 'utf8');
    const styles = await readFile(resolve(webRoot, 'src/app/styles.css'), 'utf8');

    expect(layout).toContain("import '@iss/ui/styles';");
    expect(styles).toContain("@import './utility-compat.css';");
    expect(styles).toContain("@import './brand-primitives.css';");
    expect(styles).toContain("@import './customer-shell.css';");
    expect(styles).toContain("@import './public-shell.css';");
    expect(styles).toContain("@import './public-pages.css';");
  });

  it('keeps Kalpivo values and legacy aliases in the shared token source', async () => {
    const tokens = await readFile(
      resolve(process.cwd(), 'packages/ui/src/styles/tokens.css'),
      'utf8',
    );
    const styles = await readFile(resolve(webRoot, 'src/app/styles.css'), 'utf8');

    expect(tokens).toContain('--color-brand-navy: #0B1B4D;');
    expect(tokens).toContain('--color-primary: #2D7FF9;');
    expect(tokens).toContain('--gradient-kalpivo:');
    expect(tokens).toContain('--primary: var(--color-primary);');
    expect(tokens).toContain('--font-display: var(--font-manrope');
    expect(styles).not.toContain('--primary: #533afd;');
    expect(styles).toContain('font-family: var(--font-sans);');
  });

  it('uses owned Kalpivo presentation classes for the public shell and homepage', async () => {
    const [shell, homepage, button, card, badge] = await Promise.all([
      readFile(resolve(webRoot, 'src/components/shells/PublicShell.tsx'), 'utf8'),
      readFile(resolve(webRoot, 'src/app/(public)/page.tsx'), 'utf8'),
      readFile(resolve(webRoot, 'src/components/ui/Button.tsx'), 'utf8'),
      readFile(resolve(webRoot, 'src/components/ui/Card.tsx'), 'utf8'),
      readFile(resolve(webRoot, 'src/components/ui/Badge.tsx'), 'utf8'),
    ]);

    expect(shell).toContain('publicShell');
    expect(homepage).toContain('kalpivoHome');
    expect(button).toContain('kalpivoButton');
    expect(card).toContain('kalpivoCard');
    expect(badge).toContain('kalpivoBadge');
  });

  it('keeps the customer shell on owned semantic classes instead of utility compatibility', async () => {
    const [shell, shellStyles] = await Promise.all([
      readFile(resolve(webRoot, 'src/components/shells/CustomerShell.tsx'), 'utf8'),
      readFile(resolve(webRoot, 'src/app/customer-shell.css'), 'utf8'),
    ]);

    expect(shell).toContain('customerShell__sidebar');
    expect(shell).toContain('<CreditDisplay compact');
    expect(shell).toContain('<GlobalJobTray');
    expect(shell).toContain('<NotificationCenter');
    expect(shell).toContain('<AccountMenu');
    expect(shell).not.toContain('bg-slate-');
    expect(shell).not.toContain('text-slate-');
    expect(shellStyles).toContain('.customerShell__sidebar');
    expect(shellStyles).toContain('.customerShell__mobileToggle');
  });

  it('keeps the manifest and public brand helpers on the Kalpivo identity', async () => {
    const [manifest, seo, publicPages, logo] = await Promise.all([
      readFile(resolve(webRoot, 'src/app/manifest.ts'), 'utf8'),
      readFile(resolve(webRoot, 'src/lib/seo.ts'), 'utf8'),
      readFile(resolve(webRoot, 'src/data/public-pages.ts'), 'utf8'),
      readFile(resolve(webRoot, 'src/components/brand/KalpivoLogo.tsx'), 'utf8'),
    ]);

    expect(manifest).toContain("name: KALPIVO_BRAND.name");
    expect(manifest).toContain("short_name: KALPIVO_BRAND.shortName");
    expect(manifest).toContain("theme_color: KALPIVO_BRAND.colors.navy");
    expect(seo).toContain("siteName = KALPIVO_BRAND.name");
    expect(publicPages).toContain("path: '/', title: 'Kalpivo'");
    expect(logo).toContain('Every model. Every creative. One platform.');
    expect(logo).toContain("'/brand/kalpivo-logo-primary.svg'");
    expect(logo).toContain("'/brand/kalpivo-logo-reversed.svg'");
    expect(logo).toContain("'/brand/kalpivo-mark-primary.svg'");
    expect(logo).not.toContain('function Spark');
    expect(logo).not.toContain('Studio Media Engine');
    expect(logo).not.toContain('KalpivoAI');
  });
});
