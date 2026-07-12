import { Prisma } from '@prisma/client';
import { Redis } from 'ioredis';

import prisma from '@iss/db';

import { createRedisAuthorizationCache } from './authorization-cache.js';
import { workspaceCapabilitySet, type WorkspaceCapability } from './permissions.js';

export class PermissionAdministrationError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'PermissionAdministrationError';
  }
}

const redis = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: 1,
  enableReadyCheck: false,
  enableOfflineQueue: false,
  connectTimeout: 1_000,
  commandTimeout: 1_000,
});
const cache = createRedisAuthorizationCache(redis);

export async function replaceRolePermissions(input: {
  actorId: string;
  roleName: string;
  permissions: WorkspaceCapability[];
}): Promise<{ roleName: string; authorizationVersion: number; permissions: WorkspaceCapability[] }> {
  const roleName = input.roleName.trim().toLowerCase();
  const permissions = [...new Set(input.permissions)].sort();
  if (!permissions.every((permission) => workspaceCapabilitySet.has(permission))) {
    throw new PermissionAdministrationError('Unknown workspace capability', 400);
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw(Prisma.sql`SELECT id FROM "SecurityRole" WHERE name = ${roleName} FOR UPDATE`);
    const role = await tx.securityRole.findUnique({
      where: { name: roleName },
      include: { permissions: { include: { permission: true } } },
    });
    if (!role) throw new PermissionAdministrationError('Security role not found', 404);

    const permissionRows = await tx.securityPermission.findMany({ where: { name: { in: permissions } } });
    if (permissionRows.length !== permissions.length) {
      throw new PermissionAdministrationError('Unknown workspace capability', 400);
    }
    const previousPermissions = role.permissions.map(({ permission }) => permission.name).sort();
    await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
    if (permissionRows.length) {
      await tx.rolePermission.createMany({ data: permissionRows.map(({ id }) => ({ roleId: role.id, permissionId: id })) });
    }
    const updated = await tx.securityRole.update({
      where: { id: role.id },
      data: { authorizationVersion: { increment: 1 } },
      select: { authorizationVersion: true },
    });
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: 'security.role-permissions.replace',
        entityType: 'SecurityRole',
        entityId: role.id,
        metadata: { previousPermissions, newPermissions: permissions },
      },
    });
    return { roleName, authorizationVersion: updated.authorizationVersion, permissions };
  });

  try {
    await cache.invalidate(roleName);
  } catch {
    console.error('authorization_cache_invalidation_failed', { roleName, authorizationVersion: result.authorizationVersion });
  }
  return result;
}
