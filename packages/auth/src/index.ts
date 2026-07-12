import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { Redis } from 'ioredis';
import { z } from 'zod';

import prisma from '@iss/db';

const redisURL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const redis = new Redis(redisURL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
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
    useSecureCookies: process.env.NODE_ENV === 'production',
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

export function hasWorkspaceRole(memberRole: string, requiredRole: string): boolean {
  const roleHierarchy: Record<string, number> = {
    owner: 100,
    admin: 80,
    editor: 60,
    reviewer: 40,
    viewer: 20,
    'billing-manager': 10,
  };
  const memberVal = roleHierarchy[memberRole] ?? 0;
  const reqVal = roleHierarchy[requiredRole] ?? 999;
  return memberVal >= reqVal;
}

export async function requireWorkspaceMember(userId: string, workspaceId: string, minRole: string = 'viewer') {
  const member = await getWorkspaceMember(userId, workspaceId);
  if (!member) {
    throw Object.assign(new Error('Workspace member not found or access denied'), { status: 403 });
  }
  if (!hasWorkspaceRole(member.roleName, minRole)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
  return member;
}

export async function verifyProjectAccess(userId: string, projectId: string, minRole: string = 'viewer') {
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
      await requireWorkspaceMember(userId, project.workspaceId, minRole);
      return project;
    } catch (err: any) {
      if (err.message === 'Forbidden') {
        isWorkspaceMember = true;
        workspaceRoleError = err;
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

export async function verifyAssetAccess(userId: string, assetId: string, minRole: string = 'viewer') {
  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset) {
    throw Object.assign(new Error('Asset not found'), { status: 404 });
  }
  await verifyProjectAccess(userId, asset.projectId, minRole);
  return asset;
}
