import { NextResponse, type NextRequest } from 'next/server';

const protectedPrefixes = ['/dashboard', '/create', '/projects', '/assets', '/templates', '/brand-kits', '/tools', '/billing', '/settings', '/help', '/admin', '/app'];
const publicAuthPages = ['/login', '/signup', '/forgot-password', '/reset-password', '/verification'];

// Canonical customer route migration map. New paths under `/app/*` are the
// long-term home; the legacy paths below are kept in sync until the UI
// upgrade plan retires them. See `docs/plan/iss-ui-ux-upgrade-plan/`.
const legacyAppRedirects: Array<[from: RegExp, to: string]> = [
  [/^\/dashboard\/?$/, '/app'],
  [/^\/create\/?$/, '/app/create'],
  [/^\/create\/image\/?$/, '/app/create/image'],
  [/^\/create\/background-remove\/?$/, '/app/create/joiner'],
  [/^\/create\/watermark-remove\/?$/, '/app/create/watermark'],
  [/^\/projects\/?$/, '/app/projects'],
  [/^\/projects\/([^/]+)\/?$/, '/app/projects/$1'],
  [/^\/assets\/?$/, '/app/assets'],
  [/^\/templates\/?$/, '/app/templates'],
  [/^\/brand-kits\/?$/, '/app/brand'],
  [/^\/tools\/?$/, '/app/tools'],
  [/^\/billing\/?$/, '/app/billing'],
  [/^\/settings\/?$/, '/app/settings'],
  [/^\/help\/?$/, '/app/help'],
];

function hasSessionCookie(request: NextRequest | Request): boolean {
  const cookieHeader = request.headers.get('cookie') ?? '';
  return /\b(iss\.session_token|iss\.session-token|better-auth\.session_token|better-auth\.session-token)=/.test(cookieHeader);
}

function isProtected(pathname: string): boolean {
  return protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function middleware(request: NextRequest) {
  const url = new URL(request.url);
  const signedIn = hasSessionCookie(request);

  if (url.pathname === '/login' && url.searchParams.get('logout') === '1') {
    const response = NextResponse.redirect(new URL('/login', url.origin));
    response.cookies.delete('iss.session_token');
    response.cookies.delete('iss.session-token');
    response.cookies.delete('iss.session_data');
    response.cookies.delete('iss.session-data');
    response.cookies.delete('better-auth.session_token');
    response.cookies.delete('better-auth.session-token');
    return response;
  }

  if (isProtected(url.pathname) && !signedIn) {
    const login = new URL('/login', url.origin);
    login.searchParams.set('returnTo', `${url.pathname}${url.search}`);
    return NextResponse.redirect(login);
  }

  for (const [from, to] of legacyAppRedirects) {
    if (from.test(url.pathname)) {
      const next = url.pathname.replace(from, to) + url.search;
      return NextResponse.redirect(new URL(next, url.origin), 308);
    }
  }

  if (signedIn && publicAuthPages.includes(url.pathname)) {
    const returnTo = url.searchParams.get('returnTo');
    return NextResponse.redirect(new URL(returnTo && returnTo.startsWith('/') ? returnTo : '/dashboard', url.origin));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/app/:path*',
    '/dashboard/:path*',
    '/create/:path*',
    '/projects/:path*',
    '/assets/:path*',
    '/templates/:path*',
    '/brand-kits/:path*',
    '/tools/:path*',
    '/billing/:path*',
    '/settings/:path*',
    '/help/:path*',
    '/admin/:path*',
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/verification',
  ],
};
