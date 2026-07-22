import { NextResponse } from 'next/server';
import { completeUploadSession } from '@iss/storage';
import { apiError, resolveApiUser } from '../../../../../lib/api-auth';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const sessionId = requiredString(body.sessionId) ?? requiredString(body.uploadSessionId);
    
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    if (!sessionId) {
      return NextResponse.json(
        { error: 'sessionId is required.' },
        { status: 400 },
      );
    }

    const asset = await completeUploadSession(sessionId, user.id);
    return NextResponse.json({ asset, normalizationJobId: null, pending: false });
  } catch (error) {
    return apiError(error, 'Unable to complete upload session.');
  }
}
