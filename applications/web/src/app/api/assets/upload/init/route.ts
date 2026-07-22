import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { initUploadSession } from '@iss/storage';
import { apiError, authorizeProjectAccess, requireCapability, resolveApiUser } from '../../../../../lib/api-auth';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseBytes(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const projectId = requiredString(body.projectId);
    const filename = requiredString(body.filename) ?? requiredString(body.fileName);
    const mimeType = requiredString(body.mimeType);
    const bytes = parseBytes(body.bytes);
    const checksum = requiredString(body.checksum);
    
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    if (!projectId || !filename || !mimeType || !bytes) {
      return NextResponse.json(
        { error: 'projectId, filename, mimeType, and bytes are required.' },
        { status: 400 },
      );
    }

    // Enforce project authorization and resource capabilities.
    const project = await authorizeProjectAccess(user.id, projectId, 'project.write');
    if (project.workspaceId) {
      await requireCapability(user.id, project.workspaceId, 'asset.write');
    }

    const result = await initUploadSession({
      userId: user.id,
      projectId,
      workspaceId: project.workspaceId,
      filename,
      mimeType,
      bytes,
      checksum,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return apiError(error, 'Unable to initialize upload session.');
  }
}
