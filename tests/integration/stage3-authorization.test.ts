import prisma from '@iss/db';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { Redis } from 'ioredis';

import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import {
  authorizeAsset,
  authorizeJob,
  authorizeProject,
  replaceRolePermissions,
  workspaceAuthorizer,
} from '../../packages/auth/src/index';

import { seedDatabase } from '../../packages/db/prisma/seed';

const expected = {
  owner: [
    'asset.delete',
    'asset.read',
    'asset.write',
    'billing.manage',
    'billing.read',
    'member.invite',
    'member.manage',
    'member.read',
    'project.delete',
    'project.read',
    'project.write',
    'review.comment',
    'workspace.manage',
    'workspace.read',
  ],
  admin: [
    'asset.delete',
    'asset.read',
    'asset.write',
    'billing.read',
    'member.invite',
    'member.manage',
    'member.read',
    'project.delete',
    'project.read',
    'project.write',
    'review.comment',
    'workspace.manage',
    'workspace.read',
  ],
  editor: [
    'asset.read',
    'asset.write',
    'member.read',
    'project.read',
    'project.write',
    'review.comment',
    'workspace.read',
  ],
  reviewer: ['asset.read', 'member.read', 'project.read', 'review.comment', 'workspace.read'],
  viewer: ['asset.read', 'member.read', 'project.read', 'workspace.read'],
  'billing-manager': [
    'billing.manage',
    'billing.read',
    'member.read',
    'project.read',
    'workspace.read',
  ],
} as const;

const suffix = randomUUID();
const ids: string[] = [];
let userA: Awaited<ReturnType<typeof prisma.user.create>>;
let userB: Awaited<ReturnType<typeof prisma.user.create>>;
let userViewer: Awaited<ReturnType<typeof prisma.user.create>>;
let workspaceA: Awaited<ReturnType<typeof prisma.workspace.create>>;
let workspaceB: Awaited<ReturnType<typeof prisma.workspace.create>>;
let projectA: Awaited<ReturnType<typeof prisma.project.create>>;
let projectB: Awaited<ReturnType<typeof prisma.project.create>>;
let personalProjectA: Awaited<ReturnType<typeof prisma.project.create>>;
let assetA: Awaited<ReturnType<typeof prisma.asset.create>>;
let assetB: Awaited<ReturnType<typeof prisma.asset.create>>;
let personalAssetA: Awaited<ReturnType<typeof prisma.asset.create>>;
let jobA: Awaited<ReturnType<typeof prisma.job.create>>;
let jobB: Awaited<ReturnType<typeof prisma.job.create>>;
let personalJobA: Awaited<ReturnType<typeof prisma.job.create>>;

describe('Stage 3 database-backed workspace authorization', () => {
  beforeAll(async () => {
    await seedDatabase();
    await prisma.securityRole.updateMany({ where: { name: { in: Object.keys(expected) } }, data: { authorizationVersion: 1 } });
    [userA, userB, userViewer] = await Promise.all([
      prisma.user.create({ data: { email: `authorization-a-${suffix}@example.test` } }),
      prisma.user.create({ data: { email: `authorization-b-${suffix}@example.test` } }),
      prisma.user.create({ data: { email: `authorization-viewer-${suffix}@example.test` } }),
    ]);
    ids.push(userA.id, userB.id, userViewer.id);
    [workspaceA, workspaceB] = await Promise.all([
      prisma.workspace.create({ data: { name: `Authorization A ${suffix}` } }),
      prisma.workspace.create({ data: { name: `Authorization B ${suffix}` } }),
    ]);
    await prisma.workspaceMember.createMany({
      data: [
        { workspaceId: workspaceA.id, userId: userA.id, roleName: 'EDITOR' },
        { workspaceId: workspaceA.id, userId: userViewer.id, roleName: 'VIEWER' },
        { workspaceId: workspaceB.id, userId: userB.id, roleName: 'OWNER' },
      ],
    });
    [projectA, projectB, personalProjectA] = await Promise.all([
      prisma.project.create({ data: { name: 'Workspace A project', ownerId: userB.id, workspaceId: workspaceA.id } }),
      prisma.project.create({ data: { name: 'Workspace B project', ownerId: userB.id, workspaceId: workspaceB.id } }),
      prisma.project.create({ data: { name: 'Personal A project', ownerId: userA.id } }),
    ]);
    [assetA, assetB, personalAssetA, jobA, jobB, personalJobA] = await Promise.all([
      prisma.asset.create({ data: { projectId: projectA.id, kind: 'IMAGE', storageKey: `authorization/a/${suffix}`, mimeType: 'image/png', bytes: 1 } }),
      prisma.asset.create({ data: { projectId: projectB.id, kind: 'IMAGE', storageKey: `authorization/${suffix}`, mimeType: 'image/png', bytes: 1 } }),
      prisma.asset.create({ data: { projectId: personalProjectA.id, kind: 'IMAGE', storageKey: `authorization/personal/${suffix}`, mimeType: 'image/png', bytes: 1 } }),
      prisma.job.create({ data: { projectId: projectA.id, type: 'GENERATION', input: {} } }),
      prisma.job.create({ data: { projectId: projectB.id, type: 'GENERATION', input: {} } }),
      prisma.job.create({ data: { projectId: personalProjectA.id, type: 'GENERATION', input: {} } }),
    ]);
  });

  afterAll(async () => {
    if (!userA) return;
    await prisma.job.deleteMany({ where: { projectId: { in: [projectA.id, projectB.id, personalProjectA.id] } } });
    await prisma.asset.deleteMany({ where: { projectId: { in: [projectA.id, projectB.id, personalProjectA.id] } } });
    await prisma.project.deleteMany({ where: { id: { in: [projectA.id, projectB.id, personalProjectA.id] } } });
    await prisma.workspaceMember.deleteMany({ where: { workspaceId: { in: [workspaceA.id, workspaceB.id] } } });
    await prisma.workspace.deleteMany({ where: { id: { in: [workspaceA.id, workspaceB.id] } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await seedDatabase();
    await prisma.securityRole.updateMany({ where: { name: { in: Object.keys(expected) } }, data: { authorizationVersion: 1 } });
  });

  it('exposes revocation and authorization version fields through Prisma', () => {
    const models = new Map(Prisma.dmmf.datamodel.models.map((model) => [model.name, model]));

    expect(models.get('WorkspaceMember')?.fields.some(({ name }) => name === 'revokedAt')).toBe(
      true,
    );
    expect(
      models.get('SecurityRole')?.fields.some(({ name }) => name === 'authorizationVersion'),
    ).toBe(true);
  });

  it('reconciles the complete default capability matrix idempotently', async () => {
    await seedDatabase();
    await seedDatabase();

    const roles = await prisma.securityRole.findMany({
      where: { name: { in: Object.keys(expected) } },
      include: { permissions: { include: { permission: true } } },
    });

    expect(roles).toHaveLength(6);
    for (const [roleName, permissions] of Object.entries(expected)) {
      const role = roles.find(({ name }) => name === roleName);
      expect(role?.authorizationVersion).toBe(1);
      expect(role?.permissions.map(({ permission }) => permission.name).sort()).toEqual(
        permissions,
      );
    }
  }, 15_000);

  it('hides foreign projects, assets, and jobs behind the same not-found error', async () => {
    const notFound = { status: 404, code: 'RESOURCE_NOT_FOUND' };

    await expect(authorizeProject(userA.id, projectB.id, 'project.read')).rejects.toMatchObject(notFound);
    await expect(authorizeAsset(userA.id, assetB.id, 'asset.write')).rejects.toMatchObject(notFound);
    await expect(authorizeJob(userA.id, jobB.id, 'project.write')).rejects.toMatchObject(notFound);
  });

  it('allows only the owner to access a personal project', async () => {
    await expect(authorizeProject(userA.id, personalProjectA.id, 'project.delete')).resolves.toMatchObject({ id: personalProjectA.id });
    await expect(authorizeAsset(userA.id, personalAssetA.id, 'asset.delete')).resolves.toMatchObject({ id: personalAssetA.id });
    await expect(authorizeJob(userA.id, personalJobA.id, 'project.write')).resolves.toMatchObject({ id: personalJobA.id });
    await expect(authorizeProject(userB.id, personalProjectA.id, 'project.read')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
    await expect(authorizeAsset(userB.id, personalAssetA.id, 'asset.read')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
    await expect(authorizeJob(userB.id, personalJobA.id, 'project.read')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
  });

  it('authorizes workspace resources through capability assignments', async () => {
    await expect(authorizeProject(userA.id, projectA.id, 'project.write')).resolves.toMatchObject({ id: projectA.id });
    await expect(authorizeAsset(userA.id, assetA.id, 'asset.write')).resolves.toMatchObject({ id: assetA.id, project: { id: projectA.id } });
    await expect(authorizeJob(userA.id, jobA.id, 'project.write')).resolves.toMatchObject({ id: jobA.id, project: { id: projectA.id } });
    await expect(authorizeProject(userA.id, projectA.id, 'project.delete')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
    await expect(authorizeAsset(userViewer.id, assetA.id, 'asset.write')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
    await expect(authorizeJob(userViewer.id, jobA.id, 'project.write')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
  });

  it('uses the same public error for random missing, foreign, and capability-denied IDs', async () => {
    const notFound = { status: 404, code: 'RESOURCE_NOT_FOUND', message: 'Resource not found' };

    await expect(authorizeProject(userA.id, randomUUID(), 'project.read')).rejects.toMatchObject(notFound);
    await expect(authorizeAsset(userA.id, randomUUID(), 'asset.read')).rejects.toMatchObject(notFound);
    await expect(authorizeJob(userA.id, randomUUID(), 'project.read')).rejects.toMatchObject(notFound);
    await expect(authorizeProject(userA.id, projectB.id, 'project.read')).rejects.toMatchObject(notFound);
    await expect(authorizeAsset(userViewer.id, assetA.id, 'asset.write')).rejects.toMatchObject(notFound);
    await expect(authorizeJob(userViewer.id, jobA.id, 'project.write')).rejects.toMatchObject(notFound);
  });

  it('propagates unexpected authorizer failures instead of reporting a missing resource', async () => {
    const failure = new Error('authorization store unavailable');
    const authorization = vi
      .spyOn(workspaceAuthorizer, 'requireCapability')
      .mockRejectedValueOnce(failure);

    try {
      await expect(authorizeProject(userA.id, projectA.id, 'project.read')).rejects.toBe(failure);
    } finally {
      authorization.mockRestore();
    }
  });

  it('propagates unexpected Prisma failures instead of reporting a missing resource', async () => {
    const failure = new Error('database connection failed');
    const query = vi.spyOn(prisma.project, 'findUnique').mockRejectedValueOnce(failure);
    try {
      await expect(authorizeProject(userA.id, projectA.id, 'project.read')).rejects.toBe(failure);
    } finally {
      query.mockRestore();
    }
  });

  it('replaces role permissions transactionally, audits the change, bumps the version, and authorizes immediately', async () => {
    const role = await prisma.securityRole.findUniqueOrThrow({ where: { name: 'viewer' } });
    const permissions = ['asset.read', 'project.read', 'workspace.read'] as const;

    const result = await replaceRolePermissions({ actorId: userA.id, roleName: 'viewer', permissions: [...permissions] });

    expect(result).toEqual({ roleName: 'viewer', authorizationVersion: role.authorizationVersion + 1, permissions: [...permissions] });
    await expect(workspaceAuthorizer.requireCapability(userViewer.id, workspaceA.id, 'workspace.read')).resolves.toMatchObject({ authorizationVersion: role.authorizationVersion + 1 });
    await expect(workspaceAuthorizer.requireCapability(userViewer.id, workspaceA.id, 'member.read')).rejects.toMatchObject({ status: 403 });
    expect(await prisma.auditLog.findFirst({ where: { actorId: userA.id, action: 'security.role-permissions.replace', entityId: role.id }, orderBy: { createdAt: 'desc' } })).toMatchObject({
      metadata: { previousPermissions: expected.viewer, newPermissions: [...permissions] },
    });
  });

  it('rejects unknown roles and capabilities without changing authorization state', async () => {
    await expect(replaceRolePermissions({ actorId: userA.id, roleName: 'missing', permissions: ['workspace.read'] })).rejects.toMatchObject({ status: 404 });
    await expect(replaceRolePermissions({ actorId: userA.id, roleName: 'viewer', permissions: ['unknown' as never] })).rejects.toMatchObject({ status: 400 });
  });

  it('rolls back mappings and the version when audit insertion fails', async () => {
    const before = await prisma.securityRole.findUniqueOrThrow({ where: { name: 'viewer' }, include: { permissions: { include: { permission: true } } } });
    await expect(replaceRolePermissions({ actorId: randomUUID(), roleName: 'viewer', permissions: ['workspace.read'] })).rejects.toBeTruthy();
    const after = await prisma.securityRole.findUniqueOrThrow({ where: { name: 'viewer' }, include: { permissions: { include: { permission: true } } } });
    expect(after.authorizationVersion).toBe(before.authorizationVersion);
    expect(after.permissions.map(({ permission }) => permission.name).sort()).toEqual(before.permissions.map(({ permission }) => permission.name).sort());
  });

  it('returns committed success when post-commit Redis invalidation fails', async () => {
    const failure = vi.spyOn(Redis.prototype, 'eval').mockRejectedValueOnce(new Error('redis unavailable'));
    const alert = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const result = await replaceRolePermissions({ actorId: userA.id, roleName: 'viewer', permissions: ['asset.read', 'project.read', 'workspace.read'] });
      expect(result.authorizationVersion).toBeGreaterThan(1);
      expect(alert).toHaveBeenCalledWith('authorization_cache_invalidation_failed', expect.objectContaining({ roleName: 'viewer', authorizationVersion: result.authorizationVersion }));
    } finally {
      failure.mockRestore();
      alert.mockRestore();
    }
  });
});
