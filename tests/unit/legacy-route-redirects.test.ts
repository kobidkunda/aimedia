import { beforeEach, describe, expect, it, vi } from 'vitest';

// Minimal mocks so the middleware module can import without booting Next server.
vi.mock('next/server', () => ({
  NextResponse: {
    redirect: vi.fn((url: URL, status = 307) => ({
      status,
      headers: { get: (key: string) => key === 'location' ? url.toString() : null },
      url: url.toString(),
    })),
    next: vi.fn(() => ({ headers: { get: () => null } })),
  },
}));

type CookieRecord = { name: string; value: string };

function makeRequest(pathname: string, cookies: CookieRecord[] = []) {
  const url = `http://localhost${pathname}`;
  const headers = new Headers();
  const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
  if (cookieHeader) headers.set('cookie', cookieHeader);
  return { url, headers };
}

const SIGNED_IN_COOKIES = [{ name: 'iss.session_token', value: 'sess_1' }];

const REDIRECT_CASES: Array<[from: string, to: string]> = [
  ['/dashboard', '/app'],
  ['/dashboard/', '/app'],
  ['/create', '/app/create'],
  ['/create/image', '/app/create/image'],
  ['/create/background-remove', '/app/create/joiner'],
  ['/create/watermark-remove', '/app/create/watermark'],
  ['/projects', '/app/projects'],
  ['/projects/proj_1', '/app/projects/proj_1'],
  ['/assets', '/app/assets'],
  ['/templates', '/app/templates'],
  ['/brand-kits', '/app/brand'],
  ['/tools', '/app/tools'],
  ['/billing', '/app/billing'],
  ['/settings', '/app/settings'],
  ['/help', '/app/help'],
];

describe('legacy customer route redirects (UI/UX upgrade plan)', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  for (const [from, expected] of REDIRECT_CASES) {
    it(`redirects ${from} -> ${expected} for signed-in users`, async () => {
      const { middleware } = await import('../../applications/web/src/middleware');
      const request = makeRequest(from, SIGNED_IN_COOKIES);
      const response = middleware(request as unknown as Parameters<typeof middleware>[0]);
      expect(response).toBeTruthy();
      const status = (response as { status: number }).status;
      // 308 preserves the request method and is the canonical permanent-redirect status;
      // 307 is accepted in case the underlying NextResponse implementation differs.
      expect([307, 308]).toContain(status);
      const headers = (response as { headers: { get: (key: string) => string | null } }).headers;
      const location = headers.get('location') ?? (response as { url?: string }).url ?? '';
      expect(location).toBe(`http://localhost${expected}`);
    });
  }

  it('still issues the protected-page redirect for unauthenticated legacy paths', async () => {
    const { middleware } = await import('../../applications/web/src/middleware');
    const request = makeRequest('/dashboard', []);
    const response = middleware(request as unknown as Parameters<typeof middleware>[0]);
    // Auth check runs before the legacy migration, so unauthenticated users
    // are routed to login with the original path as returnTo.
    const headers = (response as { headers: { get: (key: string) => string | null } }).headers;
    const location = headers.get('location') ?? (response as { url?: string }).url ?? '';
    expect(location).toBe('http://localhost/login?returnTo=%2Fdashboard');
  });

  it('passes through unrelated paths', async () => {
    const { middleware } = await import('../../applications/web/src/middleware');
    const request = makeRequest('/features', SIGNED_IN_COOKIES);
    const response = middleware(request as unknown as Parameters<typeof middleware>[0]);
    // No location header means NextResponse.next pass-through.
    const headers = (response as { headers: { get: (key: string) => string | null } }).headers;
    expect(headers.get('location')).toBeNull();
  });
});
