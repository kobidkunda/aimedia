import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import prisma from '@iss/db';
import { apiError, resolveApiUser } from '../../../../../lib/api-auth';

const VALID_ROLES = new Set(['ADMIN', 'EDITOR', 'REVIEWER', 'VIEWER', 'BILLING_MANAGER']);
const INVITE_EXPIRY_DAYS = 7;

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

async function assertOwnerOrAdmin(userId: string, workspaceId: string) {
  const m = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId, revokedAt: null } });
  if (!m || !['OWNER', 'ADMIN'].includes(m.roleName)) {
    throw Object.assign(new Error('Permission denied.'), { status: 403 });
  }
}

export async function GET(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;
    await assertOwnerOrAdmin(user.id, workspaceId);

    const invitations = await prisma.workspaceInvitation.findMany({
      where: { workspaceId, status: 'PENDING', expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      invitations: invitations.map((inv) => ({
        id: inv.id,
        email: inv.email,
        role: inv.role,
        expiresAt: inv.expiresAt.toISOString(),
        createdAt: inv.createdAt.toISOString(),
      })),
    });
  } catch (error) { return apiError(error, 'Unable to load invitations.'); }
}

export async function POST(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    await assertOwnerOrAdmin(user.id, workspaceId);

    const email = str(body.email)?.toLowerCase();
    const role = str(body.role)?.toUpperCase() ?? 'MEMBER';

    if (!email || !VALID_ROLES.has(role)) {
      return NextResponse.json({ error: 'Valid email and role are required.' }, { status: 400 });
    }

    // Revoke existing pending invitation for this email
    await prisma.workspaceInvitation.updateMany({ where: { workspaceId, email, status: 'PENDING' }, data: { status: 'REVOKED', revokedAt: new Date() } });

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
    const invitation = await prisma.$transaction(async (tx) => {
      const inv = await tx.workspaceInvitation.create({ data: { workspaceId, email, role: role as never, token, expiresAt } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'workspace.invite.create', entityType: 'WorkspaceInvitation', entityId: inv.id, metadata: { email, role, workspaceId } } });
      return inv;
    });

    return NextResponse.json({ invitation: { id: invitation.id, email: invitation.email, role: invitation.role, token: invitation.token, expiresAt: invitation.expiresAt.toISOString() } }, { status: 201 });
  } catch (error) { return apiError(error, 'Unable to create invitation.'); }
}

export async function DELETE(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  try {
    const { workspaceId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    await assertOwnerOrAdmin(user.id, workspaceId);

    const invitationId = str(body.invitationId);
    if (!invitationId) return NextResponse.json({ error: 'invitationId is required.' }, { status: 400 });

    await prisma.$transaction(async (tx) => {
      const inv = await tx.workspaceInvitation.findFirst({ where: { id: invitationId, workspaceId } });
      if (!inv) throw Object.assign(new Error('Invitation not found.'), { status: 404 });
      await tx.workspaceInvitation.update({ where: { id: invitationId }, data: { status: 'REVOKED', revokedAt: new Date() } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'workspace.invite.revoke', entityType: 'WorkspaceInvitation', entityId: invitationId, metadata: { workspaceId } } });
    });

    return NextResponse.json({ ok: true });
  } catch (error) { return apiError(error, 'Unable to revoke invitation.'); }
}
