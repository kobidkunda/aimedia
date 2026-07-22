import { NextResponse } from 'next/server';

import {
  authorizeProject,
  getSessionUser,
  requireWorkspaceCapability,
  ResourceNotFoundError,
  workspaceAuthorizer,
  WorkspaceAuthorizationError,
  type ActorRole,
  type WorkspaceCapability,
} from '@iss/auth';
import prisma from '@iss/db';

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
  const url = maybeNextUrl ?? (request.url ? new URL(request.url) : null);
  if (!url) return undefined;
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
  const authoritative = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, name: true, role: true, banned: true },
  }).catch(() => null);
  if (!authoritative || authoritative.banned || authoritative.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  return { id: authoritative.id, email: authoritative.email, name: authoritative.name, role: authoritative.role, fromSession: user.fromSession };
}

export function actorIdFrom(user: ApiUser, explicitActorId?: string | null): string {
  void explicitActorId;
  return user.id;
}

export async function accessibleWorkspaceIds(userId: string, capability: WorkspaceCapability): Promise<string[]> {
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId, revokedAt: null },
    select: { workspaceId: true },
  });
  const allowed = await Promise.all(memberships.map(async ({ workspaceId }) =>
    (await workspaceAuthorizer.hasCapability(userId, workspaceId, capability)) ? workspaceId : null));
  return allowed.filter((id): id is string => id !== null);
}

export const authorizeProjectAccess = authorizeProject;
export const requireCapability = requireWorkspaceCapability;

/** Hides whether a caller-selected workspace is missing, foreign, or lacks the capability. */
export async function requireScopedCapability(userId: string, workspaceId: string, capability: WorkspaceCapability) {
  try {
    return await requireWorkspaceCapability(userId, workspaceId, capability);
  } catch (error) {
    if (error instanceof WorkspaceAuthorizationError ||
      (typeof error === 'object' && error !== null && 'code' in error && error.code === 'WORKSPACE_PERMISSION_DENIED')) {
      throw new ResourceNotFoundError();
    }
    throw error;
  }
}

export function apiError(error: unknown, message: string): NextResponse {
  const status = typeof error === 'object' && error !== null && 'status' in error &&
    (error.status === 403 || error.status === 404) ? error.status : 500;
  if (status === 403) return NextResponse.json({ error: 'Forbidden.' }, { status });
  if (status === 404) return NextResponse.json({ error: 'Resource not found.' }, { status });
  console.error(message, error);
  return NextResponse.json({ error: message }, { status: 500 });
}

export function apiScopedError(error: unknown, message: string): NextResponse {
  if (typeof error === 'object' && error !== null && 'status' in error && error.status === 403) {
    return NextResponse.json({ error: 'Resource not found.' }, { status: 404 });
  }
  return apiError(error, message);
}

/** Best-effort client IP extraction for abuse controls. */
export function clientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0]!.trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  try {
    const url = new URL(request.url);
    return url.hostname || 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Fixed-window abuse limiter backed by Redis. Returns true when the caller is
 * under the limit and the counter was incremented; false when the limit is hit.
 * Fails open (returns true) if Redis is unreachable so a storage outage never
 * blocks legitimate work, but logs the failure.
 */
export async function checkAbuseLimit(
  key: string,
  windowSec: number,
  max: number,
  request: Request,
): Promise<boolean> {
  const ip = clientIp(request);
  const redisKey = `abuse:${key}:${ip}`;
  try {
    const { default: Redis } = await import('ioredis');
    const client = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    });
    try {
      await client.connect();
      const count = await client.incr(redisKey);
      if (count === 1) await client.expire(redisKey, windowSec);
      await client.quit();
      return count <= max;
    } finally {
      await client.quit().catch(() => undefined);
    }
  } catch (err) {
    console.warn('abuse limit check failed open:', err);
    return true;
  }
}
