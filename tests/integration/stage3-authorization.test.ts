import prisma from '@iss/db';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { authorizeAsset, authorizeJob, authorizeProject } from '../../packages/auth/src/index';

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
let workspaceA: Awaited<ReturnType<typeof prisma.workspace.create>>;
let workspaceB: Awaited<ReturnType<typeof prisma.workspace.create>>;
let projectA: Awaited<ReturnType<typeof prisma.project.create>>;
let projectB: Awaited<ReturnType<typeof prisma.project.create>>;
let personalProjectA: Awaited<ReturnType<typeof prisma.project.create>>;
let assetB: Awaited<ReturnType<typeof prisma.asset.create>>;
let jobB: Awaited<ReturnType<typeof prisma.job.create>>;

describe('Stage 3 database-backed workspace authorization', () => {
  beforeAll(async () => {
    await seedDatabase();
    [userA, userB] = await Promise.all([
      prisma.user.create({ data: { email: `authorization-a-${suffix}@example.test` } }),
      prisma.user.create({ data: { email: `authorization-b-${suffix}@example.test` } }),
    ]);
    ids.push(userA.id, userB.id);
    [workspaceA, workspaceB] = await Promise.all([
      prisma.workspace.create({ data: { name: `Authorization A ${suffix}` } }),
      prisma.workspace.create({ data: { name: `Authorization B ${suffix}` } }),
    ]);
    await prisma.workspaceMember.createMany({
      data: [
        { workspaceId: workspaceA.id, userId: userA.id, roleName: 'EDITOR' },
        { workspaceId: workspaceB.id, userId: userB.id, roleName: 'OWNER' },
      ],
    });
    [projectA, projectB, personalProjectA] = await Promise.all([
      prisma.project.create({ data: { name: 'Workspace A project', ownerId: userB.id, workspaceId: workspaceA.id } }),
      prisma.project.create({ data: { name: 'Workspace B project', ownerId: userB.id, workspaceId: workspaceB.id } }),
      prisma.project.create({ data: { name: 'Personal A project', ownerId: userA.id } }),
    ]);
    [assetB, jobB] = await Promise.all([
      prisma.asset.create({ data: { projectId: projectB.id, kind: 'IMAGE', storageKey: `authorization/${suffix}`, mimeType: 'image/png', bytes: 1 } }),
      prisma.job.create({ data: { projectId: projectB.id, type: 'GENERATION', input: {} } }),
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
    await expect(authorizeProject(userB.id, personalProjectA.id, 'project.read')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
  });

  it('authorizes workspace resources through capability assignments', async () => {
    await expect(authorizeProject(userA.id, projectA.id, 'project.write')).resolves.toMatchObject({ id: projectA.id });
    await expect(authorizeProject(userA.id, projectA.id, 'project.delete')).rejects.toMatchObject({ status: 404, code: 'RESOURCE_NOT_FOUND' });
  });
});
