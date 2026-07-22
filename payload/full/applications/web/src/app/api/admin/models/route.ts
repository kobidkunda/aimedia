import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { actorIdFrom, resolveAdminUser } from '../../../../lib/api-auth';

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function requiredPositiveInt(value: unknown): number | undefined {
  return Number.isInteger(value) && Number(value) > 0 ? Number(value) : undefined;
}

function optionalBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function grossMarginMinor(input: {
  creditCost: number;
  creditValueMinor: number;
  providerCostMinor: number;
  infraCostMinor: number;
}) {
  return input.creditCost * input.creditValueMinor - input.providerCostMinor - input.infraCostMinor;
}

function serializeModel(model: {
  id: string;
  providerId: string;
  name: string;
  capability: string;
  creditCost: number;
  enabled: boolean;
  config: unknown;
}) {
  const config = typeof model.config === 'object' && model.config !== null ? model.config as Record<string, unknown> : {};

  return {
    id: model.id,
    providerId: model.providerId,
    name: model.name,
    capability: model.capability,
    creditCost: model.creditCost,
    enabled: model.enabled,
    config,
    grossMarginMinor: config.grossMarginMinor,
  };
}

export async function GET(request: Request) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;
    const models = await prisma.providerModel.findMany({
      orderBy: { name: 'asc' },
      take: 200,
    });

    return NextResponse.json({ models: models.map(serializeModel) });
  } catch (error) {
    console.error('admin_models_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load models.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const actorId = requiredString(body.actorId);
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;
    const providerId = requiredString(body.providerId);
    const name = requiredString(body.name);
    const capability = requiredString(body.capability);
    const creditCost = requiredPositiveInt(body.creditCost);
    const providerCostMinor = requiredPositiveInt(body.providerCostMinor);
    const infraCostMinor = Number.isInteger(body.infraCostMinor) && Number(body.infraCostMinor) >= 0
      ? Number(body.infraCostMinor)
      : undefined;
    const creditValueMinor = requiredPositiveInt(body.creditValueMinor);
    const minimumMarginMinor = Number.isInteger(body.minimumMarginMinor) && Number(body.minimumMarginMinor) >= 0
      ? Number(body.minimumMarginMinor)
      : undefined;
    const requestedEnabled = optionalBoolean(body.enabled, true);
    const marginOverride = body.marginOverride === true;

    if (
      !providerId ||
      !name ||
      !capability ||
      !creditCost ||
      !providerCostMinor ||
      infraCostMinor === undefined ||
      !creditValueMinor ||
      minimumMarginMinor === undefined
    ) {
      return NextResponse.json(
        {
          error:
            'actorId, providerId, name, capability, creditCost, providerCostMinor, infraCostMinor, creditValueMinor, and minimumMarginMinor are required.',
        },
        { status: 400 },
      );
    }

    const grossMargin = grossMarginMinor({ creditCost, creditValueMinor, providerCostMinor, infraCostMinor });
    if (requestedEnabled && grossMargin < minimumMarginMinor && !marginOverride) {
      return NextResponse.json({ error: 'Model margin is below the configured floor.' }, { status: 409 });
    }

    const model = await prisma.$transaction(async (tx) => {
      const created = await tx.providerModel.create({ data: {
        providerId,
        name,
        capability,
        creditCost,
        enabled: requestedEnabled,
        config: {
          providerCostMinor,
          infraCostMinor,
          creditValueMinor,
          minimumMarginMinor,
          grossMarginMinor: grossMargin,
          marginOverride,
        },
      } });
      await tx.auditLog.create({
      data: {
        actorId: actorIdFrom(admin, actorId),
        action: 'model.create',
        entityType: 'ProviderModel',
        entityId: created.id,
        metadata: { providerId, name, capability, creditCost, grossMarginMinor: grossMargin, marginOverride },
      },
    });
      return created;
    });

    return NextResponse.json({ model: serializeModel(model) }, { status: 201 });
  } catch (error) {
    console.error('admin_model_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create model.' }, { status: 500 });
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
      return NextResponse.json({ error: "Model ID is required." }, { status: 400 });
    }

    const existing = await prisma.providerModel.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Model not found." }, { status: 404 });
    }

    const data: Record<string, any> = {};
    if (typeof body.enabled === "boolean") data.enabled = body.enabled;
    if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();

    const model = await prisma.$transaction(async (tx) => {
      const updated = await tx.providerModel.update({
        where: { id },
        data,
      });
      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin, actorId),
          action: "model.update",
          entityType: "ProviderModel",
          entityId: updated.id,
          metadata: { id, enabled: body.enabled, updatedFields: Object.keys(data) },
        },
      });
      return updated;
    });

    return NextResponse.json({ model: serializeModel(model) });
  } catch (error) {
    console.error("admin_model_update_failed", { error });
    return NextResponse.json({ error: "Unable to update model." }, { status: 500 });
  }
}
