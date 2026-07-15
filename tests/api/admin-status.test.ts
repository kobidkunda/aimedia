import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const authMock = { requireAdmin: vi.fn() };
const collectMock = vi.fn();

vi.mock('@iss/auth', () => ({ requireAdmin: authMock.requireAdmin }));
vi.mock('../../applications/web/src/lib/service-status', () => ({
  collectServiceStatus: collectMock,
}));

beforeEach(() => {
  authMock.requireAdmin.mockReset();
  collectMock.mockReset();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('GET /api/admin/status', () => {
  it('returns the report for an admin', async () => {
    authMock.requireAdmin.mockResolvedValueOnce({ id: 'admin_1', role: 'ADMIN' });
    collectMock.mockResolvedValueOnce({
      generatedAt: '2026-07-15T00:00:00.000Z',
      rows: [
        { id: 'postgres', group: 'infrastructure', label: 'PostgreSQL', detail: '', state: 'operational', checkedAt: '2026-07-15T00:00:00.000Z' },
      ],
      summary: { operational: 1, degraded: 0, down: 0, disabled: 0, 'not-configured': 0 },
    });

    const { GET } = await import('../../applications/web/src/app/api/admin/status/route');
    const response = await GET(new Request('http://localhost/api/admin/status'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.report.rows).toHaveLength(1);
  });

  it('returns 503 when any probe is down', async () => {
    authMock.requireAdmin.mockResolvedValueOnce({ id: 'admin_1', role: 'ADMIN' });
    collectMock.mockResolvedValueOnce({
      generatedAt: '2026-07-15T00:00:00.000Z',
      rows: [
        { id: 'postgres', group: 'infrastructure', label: 'PostgreSQL', detail: '', state: 'down', checkedAt: '2026-07-15T00:00:00.000Z', message: 'connection refused' },
      ],
      summary: { operational: 0, degraded: 0, down: 1, disabled: 0, 'not-configured': 0 },
    });

    const { GET } = await import('../../applications/web/src/app/api/admin/status/route');
    const response = await GET(new Request('http://localhost/api/admin/status'));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.ok).toBe(false);
    expect(body.report.summary.down).toBe(1);
  });

  it('returns 401 when the user is not an admin', async () => {
    authMock.requireAdmin.mockRejectedValueOnce(Object.assign(new Error('forbidden'), { status: 401 }));

    const { GET } = await import('../../applications/web/src/app/api/admin/status/route');
    const response = await GET(new Request('http://localhost/api/admin/status'));

    expect(response.status).toBe(401);
    expect(collectMock).not.toHaveBeenCalled();
  });

  it('returns 403 when the user is authenticated but not admin', async () => {
    authMock.requireAdmin.mockRejectedValueOnce(Object.assign(new Error('forbidden'), { status: 403 }));

    const { GET } = await import('../../applications/web/src/app/api/admin/status/route');
    const response = await GET(new Request('http://localhost/api/admin/status'));

    expect(response.status).toBe(403);
  });
});
