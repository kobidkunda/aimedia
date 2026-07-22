import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../lib/api-auth';

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

export async function GET(request: Request, context: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const project = await authorizeProjectAccess(user.id, projectId, 'project.read');
    const [assetCount, jobCount] = await Promise.all([
      prisma.asset.count({ where: { projectId, deletedAt: null } }),
      prisma.job.count({ where: { projectId } }),
    ]);

    return NextResponse.json({
      project: {
        id: project.id, name: project.name, ownerId: project.ownerId,
        workspaceId: project.workspaceId, archivedAt: project.archivedAt?.toISOString() ?? null,
        trashedAt: project.trashedAt?.toISOString() ?? null,
        createdAt: project.createdAt.toISOString(), updatedAt: project.updatedAt.toISOString(),
        assetCount, jobCount,
      },
    });
  } catch (error) { return apiError(error, 'Unable to load project.'); }
}

export async function PATCH(request: Request, context: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    await authorizeProjectAccess(user.id, projectId, 'project.write');

    const action = str(body.action);
    const name = str(body.name);

    if (action === 'archive') {
      await prisma.project.update({ where: { id: projectId }, data: { archivedAt: new Date() } });
      return NextResponse.json({ ok: true, action: 'archived' });
    }
    if (action === 'unarchive') {
      await prisma.project.update({ where: { id: projectId }, data: { archivedAt: null } });
      return NextResponse.json({ ok: true, action: 'unarchived' });
    }
    if (action === 'trash') {
      await prisma.project.update({ where: { id: projectId }, data: { trashedAt: new Date() } });
      return NextResponse.json({ ok: true, action: 'trashed' });
    }
    if (action === 'restore') {
      await prisma.project.update({ where: { id: projectId }, data: { trashedAt: null } });
      return NextResponse.json({ ok: true, action: 'restored' });
    }
    if (name) {
      const updated = await prisma.project.update({ where: { id: projectId }, data: { name } });
      return NextResponse.json({ project: { id: updated.id, name: updated.name } });
    }

    return NextResponse.json({ error: 'action or name required.' }, { status: 400 });
  } catch (error) { return apiError(error, 'Unable to update project.'); }
}

export async function DELETE(request: Request, context: { params: Promise<{ projectId: string }> }) {
  try {
    const { projectId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const project = await authorizeProjectAccess(user.id, projectId, 'project.write');

    // Only owner may permanently delete
    if (project.ownerId !== user.id) {
      return NextResponse.json({ error: 'Only the project owner may permanently delete.' }, { status: 403 });
    }
    // Must be in trash first
    if (!project.trashedAt) {
      return NextResponse.json({ error: 'Move to trash before permanent delete.' }, { status: 409 });
    }

    await prisma.project.delete({ where: { id: projectId } });
    return NextResponse.json({ ok: true });
  } catch (error) { return apiError(error, 'Unable to delete project.'); }
}
