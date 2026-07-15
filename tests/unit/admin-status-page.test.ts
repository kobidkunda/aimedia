import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/lib/page-auth', () => ({
  requireAdminPageUser: vi.fn(async () => ({
    id: 'admin_1',
    email: 'admin@example.com',
    name: 'Admin',
    role: 'ADMIN',
  })),
}));

const collectMock = vi.fn(async () => ({
  generatedAt: '2026-07-15T00:00:00.000Z',
  rows: [
    { id: 'postgres', group: 'infrastructure', label: 'PostgreSQL', detail: 'Primary', state: 'operational', latencyMs: 4, checkedAt: '2026-07-15T00:00:00.000Z' },
    { id: 'web_api', group: 'runtime', label: 'Web API', detail: 'Health', state: 'degraded', latencyMs: 1500, checkedAt: '2026-07-15T00:00:00.000Z' },
    { id: 'capability:speech_to_text', group: 'capability', label: 'Speech-to-text (STT)', detail: 'No provider registered', state: 'not-configured', checkedAt: '2026-07-15T00:00:00.000Z' },
  ],
  summary: { operational: 1, degraded: 1, down: 0, disabled: 0, 'not-configured': 1 },
}));

vi.mock('@/lib/service-status', () => ({
  collectServiceStatus: collectMock,
}));

describe('admin service status page', () => {
  it('exports a server component', async () => {
    const mod = await import('../../applications/web/src/app/(admin)/admin/status/page');
    expect(mod.default).toBeTypeOf('function');
    expect(mod.metadata).toBeDefined();
  });

  it('renders the collected report as groups and badges', async () => {
    const mod = await import('../../applications/web/src/app/(admin)/admin/status/page');
    const element = await mod.default();
    const text = renderToStaticMarkup(element);
    expect(text).toContain('PostgreSQL');
    expect(text).toContain('Web API');
    expect(text).toContain('Speech-to-text');
    expect(text).toContain('Operational');
    expect(text).toContain('Degraded');
    expect(text).toContain('Not configured');
  });
});
