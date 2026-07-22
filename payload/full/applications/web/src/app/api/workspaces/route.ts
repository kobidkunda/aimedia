import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { apiError, resolveApiUser } from '../../../lib/api-auth';

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: user.id, revokedAt: null },
      include: {
        workspace: {
          select: {
            id: true,
            name: true,
            createdAt: true,
            _count: { select: { members: { where: { revokedAt: null } } } },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({
      workspaces: memberships.map((m) => ({
        id: m.workspace.id,
        name: m.workspace.name,
        role: m.roleName,
        memberCount: m.workspace._count.members,
        createdAt: m.workspace.createdAt.toISOString(),
      })),
    });
  } catch (error) { return apiError(error, 'Unable to load workspaces.'); }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const name = str(body.name);
    if (!name) return NextResponse.json({ error: 'name is required.' }, { status: 400 });

    const workspace = await prisma.$transaction(async (tx) => {
      const ws = await tx.workspace.create({ data: { name } });
      await tx.workspaceMember.create({ data: { workspaceId: ws.id, userId: user.id, roleName: 'OWNER' } });
      await tx.auditLog.create({
        data: { actorId: user.id, action: 'workspace.create', entityType: 'Workspace', entityId: ws.id, metadata: { name } },
      });
      return ws;
    });

    return NextResponse.json({ workspace: { id: workspace.id, name: workspace.name } }, { status: 201 });
  } catch (error) { return apiError(error, 'Unable to create workspace.'); }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const workspaceId = str(body.workspaceId);
    const name = str(body.name);
    if (!workspaceId || !name) return NextResponse.json({ error: 'workspaceId and name are required.' }, { status: 400 });

    // Only OWNER/ADMIN may rename
    const membership = await prisma.workspaceMember.findFirst({ where: { workspaceId, userId: user.id, revokedAt: null } });
    if (!membership || !['OWNER', 'ADMIN'].includes(membership.roleName)) {
      return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const ws = await tx.workspace.update({ where: { id: workspaceId }, data: { name } });
      await tx.auditLog.create({ data: { actorId: user.id, action: 'workspace.rename', entityType: 'Workspace', entityId: workspaceId, metadata: { name } } });
      return ws;
    });

    return NextResponse.json({ workspace: { id: updated.id, name: updated.name } });
  } catch (error) { return apiError(error, 'Unable to update workspace.'); }
}
