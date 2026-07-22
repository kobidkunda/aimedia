import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { encryptSecret } from '@iss/security';
import { isUrlSafe } from '@iss/security';
import { actorIdFrom, resolveAdminUser } from '../../../../lib/api-auth';

const PROVIDER_KINDS = new Set(['IMAGE', 'VIDEO', 'LLM', 'MEDIA', 'UTILITY', 'WATERMARK', 'AUDIO']);

/**
 * Validates and normalizes a provider base URL against an SSRF allowlist. The
 * in-cluster mock provider host is always permitted; everything else must be a
 * public http/https origin without embedded credentials.
 */
function validateBaseUrl(raw: string | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const mockHost = process.env.MOCK_OPENAI_HOST ?? 'mock-openai';
  const result = isUrlSafe(raw, { allowedHosts: [mockHost, 'mock-openai', 'localhost'] });
  if (!result.safe) {
    throw Object.assign(new Error(result.reason ?? 'invalid provider url'), { status: 400 });
  }
  return result.normalized ?? raw.trim();
}

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function providerKey(): string {
  const key = process.env.ENCRYPTION_KEY_BASE64;
  // P0-016: Never fall back to a fixed/dev key. Production startup must fail
  // when the encryption key is missing, too short, or a placeholder.
  if (!key || key.length < 32) {
    throw Object.assign(new Error('ENCRYPTION_KEY_BASE64 is missing or too short; provider secrets cannot be stored.'), { status: 500, code: 'ENCRYPTION_KEY_MISSING' });
  }
  return key;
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

export async function GET(request: Request) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;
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
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;
    const name = requiredString(body.name);
    const kind = requiredString(body.kind)?.toUpperCase();
    const baseUrl = requiredString(body.baseUrl);
    const apiKey = requiredString(body.apiKey);

    if (!name || !kind || !PROVIDER_KINDS.has(kind)) {
      return NextResponse.json({ error: 'actorId, name, and valid kind are required.' }, { status: 400 });
    }

    const normalizedBaseUrl = baseUrl ? validateBaseUrl(baseUrl) : null;
    if (baseUrl && !normalizedBaseUrl) {
      return NextResponse.json({ error: 'Provider base URL is not allowed.' }, { status: 400 });
    }

    const provider = await prisma.$transaction(async (tx) => {
      const created = await tx.provider.create({ data: {
        name,
        kind: kind as never,
        enabled: false,
        baseUrl: normalizedBaseUrl,
        encryptedApiKey: apiKey ? encryptSecret(apiKey, providerKey()) : null,
        timeoutMs: Number.isInteger(body.timeoutMs) ? Number(body.timeoutMs) : 30_000,
        maxRetries: Number.isInteger(body.maxRetries) ? Number(body.maxRetries) : 3,
      } });
      await tx.auditLog.create({
      data: {
        actorId: actorIdFrom(admin, actorId),
        action: 'provider.create',
        entityType: 'Provider',
        entityId: created.id,
        metadata: { name, kind, baseUrl, hasCredential: Boolean(apiKey) },
      },
    });
      return created;
    });

    return NextResponse.json({ provider: serializeProvider(provider) }, { status: 201 });
  } catch (error) {
    console.error('admin_provider_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create provider.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json());
    const actorId = requiredString(body.actorId);
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const id = requiredString(body.id);
    if (!id) {
      return NextResponse.json({ error: "Provider ID is required." }, { status: 400 });
    }

    const existing = await prisma.provider.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Provider not found." }, { status: 404 });
    }

    const data: Record<string, any> = {};
    if (typeof body.enabled === "boolean") data.enabled = body.enabled;
    if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
    if (typeof body.maintenanceMode === "boolean") data.maintenanceMode = body.maintenanceMode;
    if (typeof body.circuitOpen === "boolean") data.circuitOpen = body.circuitOpen;
    if (typeof body.baseUrl === "string") {
      const normalized = validateBaseUrl(body.baseUrl);
      if (!normalized) {
        return NextResponse.json({ error: "Provider base URL is not allowed." }, { status: 400 });
      }
      data.baseUrl = normalized;
    }
    if (Number.isInteger(body.timeoutMs)) data.timeoutMs = Number(body.timeoutMs);
    if (Number.isInteger(body.maxRetries)) data.maxRetries = Number(body.maxRetries);
    if (typeof body.apiKey === "string" && body.apiKey.trim()) {
      data.encryptedApiKey = encryptSecret(body.apiKey.trim(), providerKey());
    }

    const provider = await prisma.$transaction(async (tx) => {
      const updated = await tx.provider.update({
        where: { id },
        data,
      });
      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin, actorId),
          action: "provider.update",
          entityType: "Provider",
          entityId: updated.id,
          metadata: { id, enabled: body.enabled, updatedFields: Object.keys(data) },
        },
      });
      return updated;
    });

    return NextResponse.json({ provider: serializeProvider(provider) });
  } catch (error) {
    console.error("admin_provider_update_failed", { error });
    return NextResponse.json({ error: "Unable to update provider." }, { status: 500 });
  }
}
