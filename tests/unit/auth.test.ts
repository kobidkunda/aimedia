import { describe, expect, it, afterAll, beforeAll } from 'vitest';
import prisma from '@iss/db';
import {
  hasRole,
  requireRole,
  requireWorkspaceMember,
  verifyProjectAccess,
  verifyAssetAccess,
  auth,
} from '../../packages/auth/src/index';

describe('Auth & Tenancy Guards', () => {
  let testUserOwner: any;
  let testUserMember: any;
  let testWorkspace: any;
  let testProject: any;
  let testAsset: any;

  beforeAll(async () => {
    // Create clean test data in database
    testUserOwner = await prisma.user.create({
      data: {
        email: `test-owner-${Date.now()}@example.com`,
        name: 'Workspace Owner',
      },
    });

    testUserMember = await prisma.user.create({
      data: {
        email: `test-member-${Date.now()}@example.com`,
        name: 'Workspace Member',
      },
    });

    testWorkspace = await prisma.workspace.create({
      data: {
        name: 'Test Workspace',
        members: {
          createMany: {
            data: [
              { userId: testUserOwner.id, roleName: 'OWNER' },
              { userId: testUserMember.id, roleName: 'EDITOR' },
            ],
          },
        },
      },
    });

    testProject = await prisma.project.create({
      data: {
        name: 'Scoped Project',
        ownerId: testUserOwner.id,
        workspaceId: testWorkspace.id,
      },
    });

    testAsset = await prisma.asset.create({
      data: {
        projectId: testProject.id,
        kind: 'IMAGE',
        storageKey: 'test/path/image.png',
        mimeType: 'image/png',
        bytes: 1024,
      },
    });
  });

  afterAll(async () => {
    // Clean up test data (Cascade delete takes care of dependencies)
    if (testAsset) {
      await prisma.asset.deleteMany({ where: { projectId: testProject.id } });
    }
    if (testProject) {
      await prisma.project.delete({ where: { id: testProject.id } });
    }
    if (testWorkspace) {
      await prisma.workspaceMember.deleteMany({ where: { workspaceId: testWorkspace.id } });
      await prisma.workspace.delete({ where: { id: testWorkspace.id } });
    }
    if (testUserOwner) {
      await prisma.user.delete({ where: { id: testUserOwner.id } });
    }
    if (testUserMember) {
      await prisma.user.delete({ where: { id: testUserMember.id } });
    }
  });

  describe('hasRole & requireRole (actor-based system roles)', () => {
    it('validates system role requirements', () => {
      const actor = { id: testUserOwner.id, roles: ['admin' as const] };
      expect(hasRole(actor, 'admin')).toBe(true);
      expect(hasRole(actor, 'owner')).toBe(false);
      expect(() => requireRole(actor, 'admin')).not.toThrow();
      expect(() => requireRole(actor, 'owner')).toThrow(/Forbidden/);
    });
  });

  describe('requireWorkspaceMember tenancy checks', () => {
    it('allows workspace access for valid members with the capability', async () => {
      const member = await requireWorkspaceMember(testUserMember.id, testWorkspace.id, 'workspace.read');
      expect(member.roleName).toBe('editor');
    });

    it('denies workspace access for valid members without the capability', async () => {
      await expect(
        requireWorkspaceMember(testUserMember.id, testWorkspace.id, 'billing.manage')
      ).rejects.toThrow(/Workspace permission denied/);
    });

    it('denies workspace access for non-members', async () => {
      await expect(
        requireWorkspaceMember('nonexistent-user', testWorkspace.id)
      ).rejects.toThrow(/Workspace permission denied/);
    });
  });

  describe('verifyProjectAccess (IDOR prevention)', () => {
    it('allows project access to the straight owner', async () => {
      const proj = await verifyProjectAccess(testUserOwner.id, testProject.id, 'project.read');
      expect(proj.id).toBe(testProject.id);
    });

    it('allows project access to workspace members meeting minimum roles', async () => {
      const proj = await verifyProjectAccess(testUserMember.id, testProject.id, 'project.write');
      expect(proj.id).toBe(testProject.id);
    });

    it('denies project access to workspace members below minimum role', async () => {
      await expect(
        verifyProjectAccess(testUserMember.id, testProject.id, 'project.delete')
      ).rejects.toThrow(/Workspace permission denied/);
    });

    it('denies project access to non-workspace users', async () => {
      const stranger = await prisma.user.create({
        data: { email: `stranger-${Date.now()}@example.com`, name: 'Stranger' }
      });
      try {
        await expect(
          verifyProjectAccess(stranger.id, testProject.id, 'project.read')
        ).rejects.toThrow(/Access denied to project/);
      } finally {
        await prisma.user.delete({ where: { id: stranger.id } });
      }
    });
  });

  describe('verifyAssetAccess (nested IDOR prevention)', () => {
    it('allows asset access if project access is allowed', async () => {
      const asset = await verifyAssetAccess(testUserMember.id, testAsset.id, 'asset.read');
      expect(asset.id).toBe(testAsset.id);
    });

    it('fails asset access if asset does not exist', async () => {
      await expect(
        verifyAssetAccess(testUserMember.id, 'nonexistent-asset')
      ).rejects.toThrow(/Asset not found/);
    });
  });

  describe('Better Auth Client/Server Instance', () => {
    it('exports auth instance correctly', () => {
      expect(auth).toBeDefined();
      expect(auth.api).toBeDefined();
    });
  });
});
