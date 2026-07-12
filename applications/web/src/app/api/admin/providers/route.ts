import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { encryptSecret } from '@iss/security';

const PROVIDER_KINDS = new Set(['IMAGE', 'VIDEO', 'LLM', 'MEDIA', 'UTILITY']);

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function providerKey(): string {
  return process.env.SECRETS_ENCRYPTION_KEY ?? Buffer.alloc(32, 1).toString('base64');
}

function serializeProvider(provider: {
  id: string;
  name: string;
  kind: string;
  enabled: boolean;
  baseUrl: string | null;
  encryptedApiKey?: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: provider.id,
    name: provider.name,
    kind: provider.kind,
    enabled: provider.enabled,
    baseUrl: provider.baseUrl,
    hasCredential: Boolean(provider.encryptedApiKey),
    createdAt: provider.createdAt.toISOString(),
    updatedAt: provider.updatedAt.toISOString(),
  };
}

export async function GET() {
  try {
    const providers = await prisma.provider.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ providers: providers.map(serializeProvider) });
  } catch (error) {
    console.error('admin_providers_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load providers.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const actorId = requiredString(body.actorId);
    const name = requiredString(body.name);
    const kind = requiredString(body.kind)?.toUpperCase();
    const baseUrl = requiredString(body.baseUrl);
    const apiKey = requiredString(body.apiKey);

    if (!actorId || !name || !kind || !PROVIDER_KINDS.has(kind)) {
      return NextResponse.json({ error: 'actorId, name, and valid kind are required.' }, { status: 400 });
    }

    const provider = await prisma.provider.create({
      data: {
        name,
        kind: kind as never,
        enabled: false,
        baseUrl: baseUrl ?? null,
        encryptedApiKey: apiKey ? encryptSecret(apiKey, providerKey()) : null,
        config: {
          timeoutMs: Number.isInteger(body.timeoutMs) ? Number(body.timeoutMs) : 30_000,
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId,
        action: 'provider.create',
        entityType: 'Provider',
        entityId: provider.id,
        metadata: { name, kind, baseUrl, hasCredential: Boolean(apiKey) },
      },
    });

    return NextResponse.json({ provider: serializeProvider(provider) }, { status: 201 });
  } catch (error) {
    console.error('admin_provider_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create provider.' }, { status: 500 });
  }
}
