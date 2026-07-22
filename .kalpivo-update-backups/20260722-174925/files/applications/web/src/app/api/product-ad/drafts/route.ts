import { NextResponse } from 'next/server';
import {
  createEmptyProductAdDraft,
  parseProductAdDraftPayload,
  type ProductAdDraftPayload,
} from '@iss/contracts';
import prisma from '@iss/db';
import {
  accessibleWorkspaceIds,
  apiError,
  authorizeProjectAccess,
  resolveApiUser,
} from '../../../../lib/api-auth';

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function versionValue(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

function serializeDraft(draft: {
  id: string;
  projectId: string;
  payload: unknown;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: draft.id,
    projectId: draft.projectId,
    payload: parseProductAdDraftPayload(draft.payload),
    version: draft.version,
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
  };
}

async function getProjectId(request: Request, body?: Record<string, unknown>) {
  const url = new URL(request.url);
  return stringValue(body?.projectId) ?? stringValue(url.searchParams.get('projectId'));
}

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;
    const projectId = await getProjectId(request);

    if (!projectId) {
      const workspaceIds = await accessibleWorkspaceIds(user.id, 'project.read');
      const drafts = await prisma.productAdDraft.findMany({
        where: {
          OR: [
            { ownerId: user.id },
            ...(workspaceIds.length ? [{ workspaceId: { in: workspaceIds } }] : []),
          ],
        },
        orderBy: { updatedAt: 'desc' },
        take: 25,
      });
      return NextResponse.json({ drafts: drafts.map(serializeDraft) });
    }

    await authorizeProjectAccess(user.id, projectId, 'project.read');
    const draft = await prisma.productAdDraft.findUnique({ where: { projectId } });

    return NextResponse.json({
      draft: draft ? serializeDraft(draft) : null,
    });
  } catch (error) {
    return apiError(error, 'Unable to load product ad draft.');
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const projectId = await getProjectId(request, body);
    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required.' }, { status: 400 });
    }

    const project = await authorizeProjectAccess(user.id, projectId, 'project.write');
    const existing = await prisma.productAdDraft.findUnique({ where: { projectId } });
    if (existing) {
      return NextResponse.json({ draft: serializeDraft(existing) });
    }

    const draft = await prisma.productAdDraft.create({
      data: {
        projectId,
        ownerId: project.ownerId,
        workspaceId: project.workspaceId,
        payload: createEmptyProductAdDraft(),
      },
    });

    return NextResponse.json({ draft: serializeDraft(draft) }, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to create product ad draft.');
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const projectId = await getProjectId(request, body);
    const expectedVersion = versionValue(body.version);
    if (!projectId || expectedVersion === undefined) {
      return NextResponse.json({ error: 'projectId and version are required.' }, { status: 400 });
    }

    await authorizeProjectAccess(user.id, projectId, 'project.write');
    let payload: ProductAdDraftPayload;
    try {
      payload = parseProductAdDraftPayload(body.payload);
    } catch {
      return NextResponse.json({ error: 'Invalid product ad draft payload.' }, { status: 400 });
    }

    const result = await prisma.productAdDraft.updateMany({
      where: { projectId, version: expectedVersion },
      data: {
        payload,
        version: { increment: 1 },
      },
    });

    if (result.count === 0) {
      const current = await prisma.productAdDraft.findUnique({ where: { projectId } });
      if (!current) {
        return NextResponse.json({ error: 'Product ad draft not found.' }, { status: 404 });
      }
      return NextResponse.json({
        error: 'Draft changed in another session.',
        draft: serializeDraft(current),
      }, { status: 409 });
    }

    const updated = await prisma.productAdDraft.findUniqueOrThrow({ where: { projectId } });
    return NextResponse.json({ draft: serializeDraft(updated) });
  } catch (error) {
    return apiError(error, 'Unable to save product ad draft.');
  }
}
