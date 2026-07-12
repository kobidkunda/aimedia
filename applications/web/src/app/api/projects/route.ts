import { NextResponse } from 'next/server';

import prisma from '@iss/db';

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
    const url = new URL(request.url);
    const userId = requiredString(url.searchParams.get('userId'));

    if (!userId) {
      return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
    }

    const projects = await prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ projects: projects.map(serializeProject) });
  } catch (error) {
    console.error('projects_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load projects.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const ownerId = requiredString(body.userId);
    const name = requiredString(body.name);

    if (!ownerId || !name) {
      return NextResponse.json({ error: 'userId and name are required.' }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: { ownerId, name },
    });

    return NextResponse.json({ project: serializeProject(project) }, { status: 201 });
  } catch (error) {
    console.error('project_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create project.' }, { status: 500 });
  }
}
