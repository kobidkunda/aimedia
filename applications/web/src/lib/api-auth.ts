import { NextResponse } from 'next/server';

import { getSessionUser, type ActorRole } from '@iss/auth';

export type ApiUser = {
  id: string;
  email?: string;
  name?: string | null;
  role: string;
  fromSession: boolean;
};

function bodyUserId(body: Record<string, unknown> | null | undefined): string | undefined {
  const value = body?.userId;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function queryUserId(request: Request): string | undefined {
  const maybeNextUrl = (request as Request & { nextUrl?: URL }).nextUrl;
  const url = maybeNextUrl ?? new URL(request.url);
  const value = url.searchParams.get('userId');
  return value?.trim() || undefined;
}

export type ApiAuthTestResolver = (
  request: Request,
  body?: Record<string, unknown> | null,
) => Promise<ApiUser | null> | ApiUser | null;

let testResolver: ApiAuthTestResolver | undefined;

/** Explicit test seam; production and development callers cannot install it. */
export function installApiAuthTestResolver(resolver?: ApiAuthTestResolver): void {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('The API authentication test resolver is available only in NODE_ENV=test.');
  }
  testResolver = resolver;
}

async function resolveIdentity(request: Request, body?: Record<string, unknown> | null): Promise<ApiUser | null> {
  const sessionUser = await getSessionUser(request).catch(() => null);
  if (sessionUser) return { ...sessionUser, fromSession: true };
  return testResolver ? testResolver(request, body) : null;
}

/**
 * Returns the authenticated user and rejects caller-selected identities.
 */
export async function resolveApiUser(
  request: Request,
  body?: Record<string, unknown> | null,
): Promise<ApiUser | NextResponse> {
  const sessionUser = await resolveIdentity(request, body);
  const clientUserId = bodyUserId(body) ?? queryUserId(request);

  if (sessionUser) {
    if (clientUserId && clientUserId !== sessionUser.id) {
      return NextResponse.json({ error: 'Client user does not match the authenticated session.' }, { status: 403 });
    }
    return sessionUser;
  }
  return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
}

export async function resolveAdminUser(
  request: Request,
  body?: Record<string, unknown> | null,
): Promise<ApiUser | NextResponse> {
  const user = await resolveIdentity(request, body);
  if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (user.role !== 'ADMIN' && user.role !== 'super-admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  return user;
}

export function actorIdFrom(user: ApiUser, explicitActorId?: string | null): string {
  void explicitActorId;
  return user.id;
}
