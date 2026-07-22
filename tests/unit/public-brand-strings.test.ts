import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';

// Helper to recursively list files
function getFiles(dir: string, filesList: string[] = []): string[] {
  const files = readdirSync(dir);
  for (const file of files) {
    const name = join(dir, file);
    if (statSync(name).isDirectory()) {
      getFiles(name, filesList);
    } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      filesList.push(name);
    }
  }
  return filesList;
}

describe('Public brand strings regression tests', () => {
  it('ensures no user-visible legacy brand strings (ISS, Infinite Studio, Lunexa) exist in public app routes, styles, and data structures', () => {
    const publicAppDir = resolve(process.cwd(), 'applications/web/src/app/(public)');
    const marketingComponentsDir = resolve(process.cwd(), 'applications/web/src/components/marketing');
    const publicDataDir = resolve(process.cwd(), 'applications/web/src/data');

    const files = [
      ...getFiles(publicAppDir),
      ...getFiles(marketingComponentsDir),
      ...getFiles(publicDataDir).filter((f) => f.includes('public')),
    ];

    // Forbidden patterns (word boundary check)
    // We want to match: ISS as a standalone word, Infinite Studio, Lunexa.
    // We should allow: "costComparison__row--iss" (CSS class, internal identifier).
    const forbiddenRegexes = [
      /\bInfinite\s+Studio\b/i,
      /\bLunexa\b/i,
    ];

    // Word boundary check for 'ISS' to avoid sub-word match issues, and ignoring specific allowed CSS / internal strings
    const hasForbiddenISS = (content: string) => {
      // Find all matches of word ISS
      const matches = content.match(/\bISS\b/g);
      if (!matches) return false;
      
      // Filter out matches that belong to known internal identifiers
      // Actually, since we preserved "costComparison__row--iss", let's replace it in the content first to avoid matching
      const cleanedContent = content.replace(/costComparison__row--iss/g, '');
      return /\bISS\b/.test(cleanedContent);
    };

    const violations: string[] = [];

    for (const file of files) {
      if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) {
        continue;
      }
      
      const content = readFileSync(file, 'utf8');
      
      for (const regex of forbiddenRegexes) {
        if (regex.test(content)) {
          violations.push(`${file}: Matched forbidden pattern ${regex}`);
        }
      }

      if (hasForbiddenISS(content)) {
        violations.push(`${file}: Matched forbidden word 'ISS'`);
      }
    }

    expect(violations, 'Violations of legacy brand strings found').toEqual([]);
  });
});
