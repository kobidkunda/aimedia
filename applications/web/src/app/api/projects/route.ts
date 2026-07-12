import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { accessibleWorkspaceIds, apiError, requireScopedCapability, resolveApiUser } from '../../../lib/api-auth';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function serializeProject(project: { id: string; ownerId: string; name: string; createdAt: Date; updatedAt: Date }) {
  return {
    id: project.id,
    ownerId: project.ownerId,
    name: project.name,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const workspaceIds = await accessibleWorkspaceIds(user.id, 'project.read');
    const projects = await prisma.project.findMany({
      where: { OR: [{ ownerId: user.id }, { workspaceId: { in: workspaceIds } }] },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ projects: projects.map(serializeProject) });
  } catch (error) {
    return apiError(error, 'Unable to load projects.');
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const name = requiredString(body.name);
    const workspaceId = requiredString(body.workspaceId);

    if (!name) {
      return NextResponse.json({ error: 'name is required.' }, { status: 400 });
    }

    if (workspaceId) await requireScopedCapability(user.id, workspaceId, 'project.write');
    const project = await prisma.project.create({
      data: { ownerId: user.id, name, ...(workspaceId ? { workspaceId } : {}) },
    });

    return NextResponse.json({ project: serializeProject(project) }, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to create project.');
  }
}
