import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { apiError, resolveApiUser } from '../../../../../lib/api-auth';

const VALID_ROLES = new Set(['OWNER', 'ADMIN', 'EDITOR', 'REVIEWER', 'VIEWER', 'BILLING_MANAGER']);

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

async function assertOwnerOrAdmin(userId: string, workspaceId: string) {
  const m = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId, revokedAt: null } });
  if (!m || !['OWNER', 'ADMIN'].includes(m.roleName)) {
    throw Object.assign(new Error('Permission denied.'), { status: 403 });
  }
  return m;
}

export async function GET(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    // Must be a member to view
    const membership = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: user.id, revokedAt: null } });
    if (!membership) return NextResponse.json({ error: 'Not a member of this workspace.' }, { status: 403 });

    const members = await prisma.workspaceMember.findMany({
      where: { workspaceId, revokedAt: null },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({
      members: members.map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.user.name,
        email: m.user.email,
        role: m.roleName,
        joinedAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error) { return apiError(error, 'Unable to load members.'); }
}

export async function PATCH(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    await assertOwnerOrAdmin(user.id, workspaceId);

    const targetUserId = str(body.targetUserId);
    const newRole = str(body.role)?.toUpperCase();

    if (!targetUserId || !newRole || !VALID_ROLES.has(newRole)) {
      return NextResponse.json({ error: 'targetUserId and valid role are required.' }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const m = await tx.workspaceMember.findFirst({ where: { workspaceId, userId: targetUserId, revokedAt: null } });
      if (!m) throw Object.assign(new Error('Member not found.'), { status: 404 });
      const result = await tx.workspaceMember.update({ where: { id: m.id }, data: { roleName: newRole as never } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'workspace.member.role_change', entityType: 'WorkspaceMember', entityId: m.id, metadata: { targetUserId, newRole, workspaceId } } });
      return result;
    });

    return NextResponse.json({ member: { id: updated.id, userId: updated.userId, role: updated.roleName } });
  } catch (error) { return apiError(error, 'Unable to update member role.'); }
}

export async function DELETE(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    await assertOwnerOrAdmin(user.id, workspaceId);

    const targetUserId = str(body.targetUserId);
    if (!targetUserId) return NextResponse.json({ error: 'targetUserId is required.' }, { status: 400 });

    await prisma.$transaction(async (tx) => {
      const m = await tx.workspaceMember.findFirst({ where: { workspaceId, userId: targetUserId, revokedAt: null } });
      if (!m) throw Object.assign(new Error('Member not found.'), { status: 404 });
      await tx.workspaceMember.update({ where: { id: m.id }, data: { revokedAt: new Date() } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'workspace.member.revoke', entityType: 'WorkspaceMember', entityId: m.id, metadata: { targetUserId, workspaceId } } });
    });

    return NextResponse.json({ ok: true });
  } catch (error) { return apiError(error, 'Unable to remove member.'); }
}
