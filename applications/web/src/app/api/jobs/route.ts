import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import type { Job, Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { signQueueAuthorizationContext } from '@iss/auth';
import { QueueName, enqueue } from '@iss/queue';
import { validateProviderRequest } from '@iss/providers';
import { accessibleWorkspaceIds, apiError, authorizeProjectAccess, resolveApiUser } from '../../../lib/api-auth';

function getString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function getIdempotencyKey(request: Request, body: Record<string, unknown>): string | undefined {
  return getString(request.headers.get('idempotency-key')) ?? getString(body.idempotencyKey);
}

function serializeJob(job: {
  id: string;
  projectId: string;
  status: string;
  type: string;
  modelId: string | null;
  costCredits: number;
  createdAt: Date;
}) {
  return {
    id: job.id,
    projectId: job.projectId,
    status: job.status,
    type: job.type,
    modelId: job.modelId,
    costCredits: job.costCredits,
    createdAt: job.createdAt.toISOString(),
  };
}

async function resolveModel(modelId: string) {
  const models = await prisma.providerModel.findMany({
    where: {
      name: modelId,
      enabled: true,
      provider: { enabled: true },
    },
    orderBy: { name: 'asc' },
    take: 1,
  });

  return models[0] || null;
}

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const workspaceIds = await accessibleWorkspaceIds(user.id, 'project.read');
    const rows = await prisma.job.findMany({
      where: { project: { OR: [{ ownerId: user.id }, { workspaceId: { in: workspaceIds } }] } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const jobs = rows.map((job: Job) => {
      const input = job.input as { prompt?: unknown } | null;

      return {
        id: job.id,
        projectId: job.projectId,
        type: job.type,
        status: job.status,
        modelId: job.modelId,
        prompt: getString(input?.prompt) ?? '',
        output: job.output,
        error: job.error,
        costCredits: job.costCredits,
        attempts: job.attempts,
        createdAt: job.createdAt.toISOString(),
        updatedAt: job.updatedAt.toISOString(),
        assetId: job.assetId,
      };
    });

    return NextResponse.json({ jobs });
  } catch (error) {
    return apiError(error, 'Unable to load jobs.');
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const projectId = getString(body.projectId);
    const prompt = getString(body.prompt);
    const modelId = getString(body.modelId) ?? 'mock';
    const idempotencyKey = getIdempotencyKey(request, body);

    if (!projectId || !prompt) {
      return NextResponse.json({ error: 'projectId and prompt are required.' }, { status: 400 });
    }

    const authorizedProject = await authorizeProjectAccess(user.id, projectId, 'project.write');

    const modelRecord = await resolveModel(modelId);
    if (!modelRecord) {
      return NextResponse.json({ error: 'Model is unavailable.' }, { status: 409 });
    }
    const costCredits = modelRecord.creditCost;
    const capability = modelRecord.capability;

    if (idempotencyKey) {
      // P0-040/041: idempotency is persisted on the Job row and scoped to the
      // project. Return the original result for retries instead of duplicating.
      const existing = await prisma.job.findFirst({
        where: { projectId, idempotencyKey },
        orderBy: { createdAt: 'desc' },
      });

      if (existing) {
        return NextResponse.json({ idempotent: true, job: serializeJob(existing) });
      }
    }

    const providerRequest = validateProviderRequest({
      prompt,
      inputAssetUrls: Array.isArray(body.inputAssetUrls) ? body.inputAssetUrls.filter((value) => typeof value === 'string') : [],
      parameters: typeof body.parameters === 'object' && body.parameters !== null ? body.parameters as Record<string, unknown> : {},
      userId: user.id,
      projectId,
      capability,
      modelName: modelId,
    });
    const jobInput = {
      ...providerRequest,
      idempotencyKey,
    };

    const { job, outbox } = await prisma.$transaction(async (tx) => {
      // Enforce scoped uniqueness so a repeated idempotency key cannot produce
      // a second job inside the same transaction window.
      if (idempotencyKey) {
        const clash = await tx.job.findFirst({ where: { projectId, idempotencyKey } });
        if (clash) {
          return { job: clash, outbox: null as unknown as typeof clash };
        }
      }
      const created = await tx.job.create({ data: {
        projectId,
        type: 'GENERATION',
        status: 'QUEUED',
        modelId,
        idempotencyKey: idempotencyKey ?? null,
        input: jobInput as Prisma.JsonObject,
        costCredits,
      } });
      const pending = await tx.queueOutbox.create({ data: {
        jobId: created.id, queueName: QueueName.generation, jobName: 'generate',
        actorId: user.id, workspaceId: authorizedProject.workspaceId ?? null,
        capability: 'project.write',
      } });
      return { job: created, outbox: pending };
    });

    const authorization = signQueueAuthorizationContext({
      actorId: user.id, workspaceId: authorizedProject.workspaceId ?? null,
      resourceId: job.id, capability: 'project.write', issuedAt: Date.now(),
      nonce: randomUUID(), version: 1,
    }, process.env.AUTHORIZATION_CONTEXT_SECRET ?? '');
    try {
      await enqueue(QueueName.generation, 'generate', { jobId: job.id, authorization }, { jobId: `outbox-${outbox.id}-attempt-0` });
      await prisma.queueOutbox.update({ where: { id: outbox.id }, data: {
        status: 'PUBLISHED', publishedAt: new Date(), attempts: { increment: 1 }, lastError: null,
      } });
    } catch (error) {
      await prisma.queueOutbox.update({ where: { id: outbox.id }, data: {
        status: 'PENDING', attempts: { increment: 1 },
        lastError: error instanceof Error ? error.message.slice(0, 500) : 'queue publication failed',
        nextAttemptAt: new Date(Date.now() + 30_000),
      } });
    }

    return NextResponse.json(
      {
        idempotent: false,
        job: serializeJob(job),
      },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error, 'Unable to create job.');
  }
}
