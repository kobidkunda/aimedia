import { beforeEach, describe, expect, it, vi } from 'vitest';

const prisma = vi.hoisted(() => ({
  workspaceMember: { findFirst: vi.fn(), update: vi.fn() },
  workspaceInvitation: { updateMany: vi.fn(), create: vi.fn() },
  auditLog: { create: vi.fn() },
  $transaction: vi.fn(async (callback) => callback(prisma)),
}));

const resolveApiUser = vi.hoisted(() => vi.fn());

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('../../applications/web/src/lib/api-auth', () => ({
  apiError: vi.fn((_error, message) => Response.json({ error: message }, { status: 500 })),
  resolveApiUser,
}));

describe('workspace role mutation APIs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveApiUser.mockResolvedValue({ id: 'owner-1', role: 'USER', fromSession: false });
    prisma.workspaceMember.findFirst.mockResolvedValue({ id: 'owner-membership', roleName: 'OWNER' });
    prisma.workspaceInvitation.updateMany.mockResolvedValue({ count: 0 });
    prisma.workspaceInvitation.create.mockResolvedValue({
      id: 'invite-1',
      email: 'editor@example.test',
      role: 'EDITOR',
      token: 'token',
      expiresAt: new Date('2026-07-21T00:00:00.000Z'),
    });
    prisma.workspaceMember.update.mockResolvedValue({ id: 'member-1', userId: 'member-1', roleName: 'EDITOR' });
    prisma.auditLog.create.mockResolvedValue({});
  });

  it('creates invitations using the persisted EDITOR workspace enum', async () => {
    const { POST } = await import('../../applications/web/src/app/api/workspaces/[workspaceId]/invitations/route');

    const response = await POST(new Request('http://localhost/api/workspaces/workspace-1/invitations', {
      method: 'POST',
      body: JSON.stringify({ email: 'editor@example.test', role: 'EDITOR' }),
    }), { params: Promise.resolve({ workspaceId: 'workspace-1' }) });

    expect(response.status).toBe(201);
    expect(prisma.workspaceInvitation.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ role: 'EDITOR' }),
    });
  });

  it('updates members using the persisted EDITOR workspace enum', async () => {
    prisma.workspaceMember.findFirst
      .mockResolvedValueOnce({ id: 'owner-membership', roleName: 'OWNER' })
      .mockResolvedValueOnce({ id: 'member-1', userId: 'member-1', roleName: 'VIEWER' });
    const { PATCH } = await import('../../applications/web/src/app/api/workspaces/[workspaceId]/members/route');

    const response = await PATCH(new Request('http://localhost/api/workspaces/workspace-1/members', {
      method: 'PATCH',
      body: JSON.stringify({ targetUserId: 'member-1', role: 'EDITOR' }),
    }), { params: Promise.resolve({ workspaceId: 'workspace-1' }) });

    expect(response.status).toBe(200);
    expect(prisma.workspaceMember.update).toHaveBeenCalledWith({
      where: { id: 'member-1' },
      data: { roleName: 'EDITOR' },
    });
  });

  it('revokes a distinct member identified by targetUserId', async () => {
    prisma.workspaceMember.findFirst
      .mockResolvedValueOnce({ id: 'owner-membership', roleName: 'OWNER' })
      .mockResolvedValueOnce({ id: 'member-1', userId: 'member-1', roleName: 'EDITOR' });
    const { DELETE } = await import('../../applications/web/src/app/api/workspaces/[workspaceId]/members/route');

    const response = await DELETE(new Request('http://localhost/api/workspaces/workspace-1/members', {
      method: 'DELETE',
      body: JSON.stringify({ targetUserId: 'member-1' }),
    }), { params: Promise.resolve({ workspaceId: 'workspace-1' }) });

    expect(response.status).toBe(200);
    expect(prisma.workspaceMember.update).toHaveBeenCalledWith({
      where: { id: 'member-1' },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
