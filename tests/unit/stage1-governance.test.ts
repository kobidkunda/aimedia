import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const requirementIds = [
  'REQ-PUB-001',
  'REQ-USER-001',
  'REQ-ADMIN-001',
  'REQ-FREE-001',
  'REQ-GEN-001',
  'REQ-BILL-001',
  'REQ-PROJ-001',
  'REQ-ASSET-001',
  'REQ-JOB-001',
  'REQ-MOD-001',
  'REQ-ANALYTICS-001',
  'REQ-SUPPORT-001',
  'REQ-OPS-001',
];

function read(path: string): string {
  return readFileSync(path, 'utf8');
}

describe('Stage 1 governance docs', () => {
  it('maps every registered requirement into the traceability matrix', () => {
    const register = read('docs/architecture/requirements-register.md');
    const traceability = read('docs/architecture/traceability.md');

    for (const id of requirementIds) {
      expect(register).toContain(id);
      expect(traceability).toContain(id);
    }
  });

  it('records non-goals to constrain the first production release', () => {
    const register = read('docs/architecture/requirements-register.md');

    expect(register).toContain('Non-goals for First Production Release');
    expect(register).toContain('Supabase');
    expect(register).toContain('Invisible provenance');
  });

  it('documents architecture and delivery gates', () => {
    expect(read('docs/architecture/adr-0001-platform-baseline.md')).toContain('BullMQ workers');
    expect(read('docs/operations/delivery-workflow.md')).toContain('Stage Gates');
    expect(read('CODEOWNERS')).toContain('/packages/billing/');
  });
});
