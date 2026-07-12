import { Redis } from 'ioredis';

import prisma from '@iss/db';

import { createRedisAuthorizationCache, type AuthorizationCache } from './authorization-cache.js';
import { workspaceCapabilitySet, type WorkspaceCapability } from './permissions.js';

export interface MembershipGrant {
  roleName: string;
  authorizationVersion: number;
  revokedAt: Date | null;
}

export interface AuthorizationStore {
  findMembershipGrant(userId: string, workspaceId: string): Promise<MembershipGrant | null>;
  listRolePermissions(roleName: string): Promise<string[]>;
}

export interface WorkspaceAuthorizer {
  hasCapability(
    userId: string,
    workspaceId: string,
    capability: WorkspaceCapability,
  ): Promise<boolean>;
  requireCapability(
    userId: string,
    workspaceId: string,
    capability: WorkspaceCapability,
  ): Promise<MembershipGrant>;
}

export class WorkspaceAuthorizationError extends Error {
  readonly status = 403;
  readonly code = 'WORKSPACE_PERMISSION_DENIED';

  constructor() {
    super('Workspace permission denied');
    this.name = 'WorkspaceAuthorizationError';
  }
}

interface AuthorizerDependencies {
  store: AuthorizationStore;
  cache?: AuthorizationCache;
  cacheTimeoutMs?: number;
}

const denied = () => new WorkspaceAuthorizationError();

function withTimeout<T>(operation: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Authorization cache timed out')), timeoutMs);
    operation.then(
      (value) => {
        clearTimeout(timeout);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timeout);
        reject(error);
      },
    );
  });
}

export function createWorkspaceAuthorizer({
  store,
  cache,
  cacheTimeoutMs = 100,
}: AuthorizerDependencies): WorkspaceAuthorizer {
  if (!Number.isFinite(cacheTimeoutMs) || cacheTimeoutMs <= 0) {
    throw new RangeError('Authorization cache timeout must be a positive number');
  }
  async function resolve(
    userId: string,
    workspaceId: string,
  ): Promise<{ grant: MembershipGrant; permissions: ReadonlySet<WorkspaceCapability> } | null> {
    let grant: MembershipGrant | null;
    try {
      grant = await store.findMembershipGrant(userId, workspaceId);
    } catch {
      throw denied();
    }
    if (!grant || grant.revokedAt !== null) return null;

    if (cache) {
      try {
        const cached = await withTimeout(
          cache.get(grant.roleName, grant.authorizationVersion),
          cacheTimeoutMs,
        );
        if (cached) return { grant, permissions: cached };
      } catch {
        // Redis is an optimization only. PostgreSQL remains authoritative.
      }
    }

    let names: string[];
    try {
      names = await store.listRolePermissions(grant.roleName);
    } catch {
      throw denied();
    }
    if (!names.every((name) => workspaceCapabilitySet.has(name))) throw denied();

    const permissions = new Set(names as WorkspaceCapability[]);
    if (cache) {
      try {
        await withTimeout(
          cache.set(grant.roleName, grant.authorizationVersion, permissions),
          cacheTimeoutMs,
        );
      } catch {
        // Authorization succeeds from the authoritative store even if caching fails.
      }
    }
    return { grant, permissions };
  }

  return {
    async hasCapability(userId, workspaceId, capability) {
      try {
        const resolved = await resolve(userId, workspaceId);
        return resolved?.permissions.has(capability) ?? false;
      } catch {
        return false;
      }
    },

    async requireCapability(userId, workspaceId, capability) {
      const resolved = await resolve(userId, workspaceId).catch(() => null);
      if (!resolved?.permissions.has(capability)) throw denied();
      return resolved.grant;
    },
  };
}

export const prismaAuthorizationStore: AuthorizationStore = {
  async findMembershipGrant(userId, workspaceId) {
    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      select: { roleName: true, revokedAt: true },
    });
    if (!member) return null;

    const roleName = member.roleName.toLowerCase().replaceAll('_', '-');
    const role = await prisma.securityRole.findUnique({
      where: { name: roleName },
      select: { authorizationVersion: true },
    });
    if (!role) return null;
    return { roleName, authorizationVersion: role.authorizationVersion, revokedAt: member.revokedAt };
  },

  async listRolePermissions(roleName) {
    const role = await prisma.securityRole.findUnique({
      where: { name: roleName },
      select: { permissions: { select: { permission: { select: { name: true } } } } },
    });
    if (!role) return [];
    return role.permissions.map(({ permission }) => permission.name);
  },
};

const authorizationRedis = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: 1,
  enableReadyCheck: false,
  enableOfflineQueue: false,
  connectTimeout: 1_000,
  commandTimeout: 1_000,
});

export const workspaceAuthorizer = createWorkspaceAuthorizer({
  store: prismaAuthorizationStore,
  cache: createRedisAuthorizationCache(authorizationRedis),
});

export function requireWorkspaceCapability(
  userId: string,
  workspaceId: string,
  capability: WorkspaceCapability,
) {
  return workspaceAuthorizer.requireCapability(userId, workspaceId, capability);
}
