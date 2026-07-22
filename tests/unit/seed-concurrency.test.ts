import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

describe('database seed concurrency', () => {
  it('serializes canonical role-permission reconciliation inside its transaction', () => {
    const seed = readFileSync('packages/db/prisma/seed.ts', 'utf8');

    expect(seed).toContain("pg_advisory_xact_lock(735_102_401)");
  });
});
