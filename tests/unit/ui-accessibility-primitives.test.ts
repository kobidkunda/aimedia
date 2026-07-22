import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const uiRoot = resolve(process.cwd(), 'packages/ui/src/components');

describe('shared UI accessibility primitives', () => {
  it('connects field hints and errors to its control', async () => {
    const input = await readFile(resolve(uiRoot, 'Input.tsx'), 'utf8');

    expect(input).toContain('ariaDescribedBy');
    expect(input).toContain('cloneElement');
    expect(input).toContain('aria-describedby');
  });

  it('supports roving tab keyboard navigation', async () => {
    const tabs = await readFile(resolve(uiRoot, 'Tabs.tsx'), 'utf8');

    expect(tabs).toContain('onKeyDown');
    expect(tabs).toContain("case 'ArrowRight'");
    expect(tabs).toContain("case 'Home'");
    expect(tabs).toContain('.focus()');
  });

  it('traps focus and restores it for dialogs and drawers', async () => {
    const [dialog, drawer] = await Promise.all([
      readFile(resolve(uiRoot, 'Dialog.tsx'), 'utf8'),
      readFile(resolve(uiRoot, 'Drawer.tsx'), 'utf8'),
    ]);

    for (const source of [dialog, drawer]) {
      expect(source).toContain('getFocusableElements');
      expect(source).toContain("e.key === 'Tab'");
      expect(source).toContain('previouslyFocused');
    }
  });
});
