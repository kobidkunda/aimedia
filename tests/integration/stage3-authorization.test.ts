import prisma from '@iss/db';
import { Prisma } from '@prisma/client';
import { describe, expect, it } from 'vitest';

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

describe('Stage 3 database-backed workspace authorization', () => {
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
});
