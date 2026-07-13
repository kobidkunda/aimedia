import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { Redis } from 'ioredis';
import { z } from 'zod';
import os from 'node:os';

import prisma from '@iss/db';

import type { WorkspaceCapability } from './permissions.js';
import {
  WorkspaceAuthorizationError,
  requireWorkspaceCapability,
} from './workspace-authorization.js';

export * from './authorization-cache.js';
export * from './permissions.js';
export * from './permission-administration.js';
export * from './queue-authorization.js';
export * from './resource-authorization.js';
export * from './workspace-authorization.js';
export * from './worker-authorization.js';
export * from './job-state.js';

const redisURL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const redis = new Redis(redisURL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

const getLocalIPs = () => {
  const interfaces = os.networkInterfaces();
  const ips = ['http://localhost:3000', 'http://127.0.0.1:3000'];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4') {
        ips.push(`http://${net.address}:3000`);
      }
    }
  }
  return ips;
};

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || process.env.APP_BASE_URL || 'http://localhost:3000',
  secret: process.env.BETTER_AUTH_SECRET,
 database: prismaAdapter(prisma, {
   provider: 'postgresql',
 }),
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: false,
        defaultValue: 'USER',
      },
      banned: {
        type: 'boolean',
        required: false,
        defaultValue: false,
      },
      banReason: {
        type: 'string',
        required: false,
      },
    },
  },
 trustedOrigins: [
    ...getLocalIPs(),
    ...(process.env.TRUSTED_ORIGINS ? process.env.TRUSTED_ORIGINS.split(',') : []),
  ],
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes
      strategy: 'compact',
    },
  },
  advanced: {
    useSecureCookies: process.env.SESSION_SECURE_COOKIES === 'true',
    cookiePrefix: 'iss',
    defaultCookieAttributes: {
      sameSite: 'lax',
    },
  },
  secondaryStorage: {
    get: async (key) => redis.get(key),
    set: async (key, value, expiry) => {
      if (expiry) {
        await redis.set(key, value, 'EX', expiry);
      } else {
        await redis.set(key, value);
      }
    },
    delete: async (key) => {
      await redis.del(key);
    },
  },
  rateLimit: {
    enabled: true,
    window: 10,
    max: 100,
    storage: 'secondary-storage',
    customRules: {
      '/api/auth/sign-in/email': {
        window: 10,
        max: 5,
      },
      '/api/auth/sign-up/email': {
        window: 10,
        max: 3,
      },
    },
  },
});

export const ActorRole = z.enum([
  'owner',
  'admin',
  'editor',
  'reviewer',
  'viewer',
  'billing-manager',
  'support-admin',
  'billing-admin',
  'moderation-admin',
  'operations-admin',
  'read-only-auditor',
  'super-admin',
]);

export type ActorRole = z.infer<typeof ActorRole>;

export type Actor = {
  id: string;
  roles: ActorRole[];
  workspaceId?: string;
};

export function hasRole(actor: Actor, role: ActorRole): boolean {
  return actor.roles.includes(role) || actor.roles.includes('super-admin');
}

export function requireRole(actor: Actor | null | undefined, role: ActorRole): Actor {
  if (!actor || !hasRole(actor, role)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
  return actor;
}

export async function getSession(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  return session;
}

export async function getWorkspaceMember(userId: string, workspaceId: string) {
  return prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
  });
}

export async function requireWorkspaceMember(
  userId: string,
  workspaceId: string,
  capability: WorkspaceCapability = 'workspace.read',
) {
  return requireWorkspaceCapability(userId, workspaceId, capability);
}

export async function verifyProjectAccess(
  userId: string,
  projectId: string,
  capability: WorkspaceCapability = 'project.read',
) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    throw Object.assign(new Error('Project not found'), { status: 404 });
  }
  if (project.ownerId === userId) {
    return project;
  }
  let isWorkspaceMember = false;
  let workspaceRoleError: any = null;
  if (project.workspaceId) {
    try {
      await requireWorkspaceMember(userId, project.workspaceId, capability);
      return project;
    } catch (err: unknown) {
      if (err instanceof WorkspaceAuthorizationError) {
        const member = await getWorkspaceMember(userId, project.workspaceId);
        if (member && member.revokedAt === null) {
          isWorkspaceMember = true;
          workspaceRoleError = err;
        }
      }
    }
  }
  const pMembership = await prisma.membership.findUnique({
    where: {
      userId_projectId: {
        userId,
        projectId,
      },
    },
  });
  if (!pMembership) {
    if (isWorkspaceMember && workspaceRoleError) {
      throw workspaceRoleError;
    }
    throw Object.assign(new Error('Access denied to project'), { status: 403 });
  }
  return project;
}

export async function verifyAssetAccess(
  userId: string,
  assetId: string,
  capability: WorkspaceCapability = 'asset.read',
) {
  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset) {
    throw Object.assign(new Error('Asset not found'), { status: 404 });
  }
  await verifyProjectAccess(userId, asset.projectId, capability);
  return asset;
}

/**
 * Resolves the authenticated user for a Next.js Route Handler / Server
 * Component. Returns null when unauthenticated so callers can decide whether
 * to 401 or redirect.
 */
export async function getSessionUser(request: Request): Promise<{
  id: string;
  email: string;
  name: string | null;
  role: string;
} | null> {
  const session = await getSession(request);
  if (!session?.user) return null;
  const user = session.user as { id: string; email: string; name?: string | null; role?: string };
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? null,
    role: user.role ?? 'USER',
  };
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireUser(request: Request) {
  const user = await getSessionUser(request);
  if (!user) {
    throw new AuthError('Authentication required', 401);
  }
  return user;
}

export async function requireAdmin(request: Request) {
  const user = await requireUser(request);
  if (user.role !== 'ADMIN' && !hasRole({ id: user.id, roles: [user.role as ActorRole] }, 'super-admin')) {
    throw new AuthError('Admin access required', 403);
  }
  return user;
}

if (typeof process !== 'undefined' && process.env.NODE_ENV !== 'test') {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const customerEmail = process.env.CUSTOMER_EMAIL;
  const customerPassword = process.env.CUSTOMER_PASSWORD;

  if (adminEmail && adminPassword) {
    (async () => {
      try {
        const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
        if (!existing) {
          await auth.api.signUpEmail({
            body: {
              email: adminEmail,
              password: adminPassword,
              name: 'Admin User',
            },
          });
          await prisma.user.update({
            where: { email: adminEmail },
            data: { role: 'ADMIN' },
          });
          console.log(`[Auth Seed] Seeded admin user: ${adminEmail}`);
        }
      } catch (err) {
        console.error('[Auth Seed] Failed to seed admin user:', err);
      }
    })();
  }

  if (customerEmail && customerPassword) {
    (async () => {
      try {
        const existing = await prisma.user.findUnique({ where: { email: customerEmail } });
        if (!existing) {
          await auth.api.signUpEmail({
            body: {
              email: customerEmail,
              password: customerPassword,
              name: 'Customer User',
            },
          });
          console.log(`[Auth Seed] Seeded customer user: ${customerEmail}`);
        }
      } catch (err) {
        console.error('[Auth Seed] Failed to seed customer user:', err);
      }
    })();
  }
}
