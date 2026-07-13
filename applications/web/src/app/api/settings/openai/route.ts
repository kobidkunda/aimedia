import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { encryptSecret } from '@iss/security';
import { resolveApiUser } from '../../../../lib/api-auth';

function providerKey(): string {
  return process.env.ENCRYPTION_KEY_BASE64 ?? Buffer.alloc(32, 1).toString('base64');
}

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const provider = await prisma.provider.findUnique({
      where: { id: 'mock-openai-provider-id' },
      select: {
        id: true,
        name: true,
        enabled: true,
        baseUrl: true,
        encryptedApiKey: true,
      },
    });

    if (!provider) {
      return NextResponse.json({ error: 'Mock OpenAI Provider not found.' }, { status: 404 });
    }

    return NextResponse.json({
      provider: {
        id: provider.id,
        name: provider.name,
        enabled: provider.enabled,
        baseUrl: provider.baseUrl,
        hasCredential: Boolean(provider.encryptedApiKey),
      },
    });
  } catch (error) {
    console.error('load_openai_settings_failed', error);
    return NextResponse.json({ error: 'Unable to load OpenAI settings.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const baseUrl = typeof body.baseUrl === 'string' ? body.baseUrl.trim() : null;
    const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : null;
    const enabled = typeof body.enabled === 'boolean' ? body.enabled : undefined;

    const data: Record<string, any> = {};
    if (baseUrl !== null) data.baseUrl = baseUrl;
    if (enabled !== undefined) data.enabled = enabled;
    if (apiKey) {
      data.encryptedApiKey = encryptSecret(apiKey, providerKey());
    }

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.provider.update({
        where: { id: 'mock-openai-provider-id' },
        data,
      });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: 'provider.update',
          entityType: 'Provider',
          entityId: p.id,
          metadata: { id: p.id, enabled: body.enabled, updatedFields: Object.keys(data), source: 'user-settings' },
        },
      });

      return p;
    });

    return NextResponse.json({
      provider: {
        id: updated.id,
        name: updated.name,
        enabled: updated.enabled,
        baseUrl: updated.baseUrl,
        hasCredential: Boolean(updated.encryptedApiKey),
      },
    });
  } catch (error) {
    console.error('update_openai_settings_failed', error);
    return NextResponse.json({ error: 'Unable to update OpenAI settings.' }, { status: 500 });
  }
}