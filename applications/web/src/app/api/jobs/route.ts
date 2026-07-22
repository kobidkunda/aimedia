import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import type { Job, Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { signQueueAuthorizationContext } from '@iss/auth';
import { QueueName, enqueue } from '@iss/queue';
import { validateProviderRequest } from '@iss/providers';
import {
  WatermarkRemovalJobInput,
  WATERMARK_POLICY_VERSION,
  WATERMARK_DISCLOSURE,
} from '@iss/contracts';
import { createHash } from 'node:crypto';
import { accessibleWorkspaceIds, apiError, authorizeProjectAccess, checkAbuseLimit, clientIp, resolveApiUser } from '../../../lib/api-auth';

function ipHash(ip: string): string {
  return createHash('sha256').update(`${process.env.WATERMARK_IP_SECRET ?? 'iss'}::${ip}`).digest('hex').slice(0, 64);
}

/**
 * Creates a watermark-removal MEDIA_PROCESS job with the validated contract
 * input and enqueues it to the media queue. Reservation + cost are computed by
 * the worker at processing time; the API only stores the policy-checked input.
 */
async function createWatermarkJob(params: {
  user: { id: string };
  projectId: string;
  workspaceId: string | null;
  body: Record<string, unknown>;
  rawParameters: Record<string, unknown>;
  idempotencyKey?: string;
  ip: string;
}): Promise<{ job: Job; outbox: { id: string } }> {
  const raw = params.rawParameters;
  const body = params.body;
  const inputAssetId = getString(body.inputAssetId) ?? getString(raw.inputAssetId);
  const inputKindStr = getString(body.inputKind) ?? getString(raw.inputKind);
  const inputKind = inputKindStr === 'video' ? 'video' : 'image';
  const maskModeStr = getString(body.maskMode) ?? getString(raw.maskMode);
  const maskMode = maskModeStr === 'manual' ? 'manual' : maskModeStr === 'profile' ? 'profile' : 'auto';
  const qualityModeStr = getString(body.qualityMode) ?? getString(raw.qualityMode);
  const qualityMode = qualityModeStr === 'high' ? 'high' : 'fast';
  const preserveAudioVal = body.preserveAudio ?? raw.preserveAudio;
  const preserveAudio = preserveAudioVal !== false;
  const profileId = getString(body.profileId) ?? getString(raw.profileId);
  const maskAssetId = getString(body.maskAssetId) ?? getString(raw.maskAssetId);
  const outputFormat = getString(body.outputFormat) ?? getString(raw.outputFormat);
  const queueName = inputKind === 'video' ? QueueName.watermarkVideo : QueueName.watermarkImage;

  const jobInput: WatermarkRemovalJobInput = WatermarkRemovalJobInput.parse({
    operation: 'remove_visible_watermark',
    inputAssetId: inputAssetId ?? '',
    inputKind,
    maskMode,
    ...(profileId ? { profileId: profileId as 'gemini-visible-v1' } : {}),
    ...(maskAssetId ? { maskAssetId } : {}),
    ...(outputFormat ? { outputFormat } : {}),
    qualityMode,
    preserveAudio,
    attestation: {
      accepted: true,
      policyVersion: WATERMARK_POLICY_VERSION,
      acceptedAt: new Date().toISOString(),
      clientIpHash: ipHash(params.ip),
    },
  });

  const { job, outbox } = await prisma.$transaction(async (tx) => {
    if (params.idempotencyKey) {
      const clash = await tx.job.findFirst({ where: { projectId: params.projectId, idempotencyKey: params.idempotencyKey } });
      if (clash) return { job: clash, outbox: null as unknown as typeof clash };
    }
    const created = await tx.job.create({
      data: {
        projectId: params.projectId,
        type: 'MEDIA_PROCESS',
        status: 'QUEUED',
        modelId: 'watermark-engine',
        idempotencyKey: params.idempotencyKey ?? null,
        input: jobInput as unknown as Prisma.JsonObject,
        costCredits: 0,
      },
    });
    const pending = await tx.queueOutbox.create({
      data: {
        jobId: created.id, queueName, jobName: 'watermark',
        actorId: params.user.id, workspaceId: params.workspaceId, capability: 'project.write',
      },
    });
    return { job: created, outbox: pending };
  });

  const authorization = signQueueAuthorizationContext({
    actorId: params.user.id, workspaceId: params.workspaceId,
    resourceId: job.id, capability: 'project.write', issuedAt: Date.now(),
    nonce: randomUUID(), version: 1,
  }, process.env.AUTHORIZATION_CONTEXT_SECRET ?? '');
  try {
    await enqueue(queueName, 'watermark', { jobId: job.id, authorization }, { jobId: `outbox-${outbox.id}-attempt-0` });
    await prisma.queueOutbox.update({ where: { id: outbox.id }, data: { status: 'PUBLISHED', publishedAt: new Date(), attempts: { increment: 1 }, lastError: null } });
  } catch (error) {
    await prisma.queueOutbox.update({ where: { id: outbox.id }, data: { status: 'PENDING', attempts: { increment: 1 }, lastError: error instanceof Error ? error.message.slice(0, 500) : 'queue publication failed', nextAttemptAt: new Date(Date.now() + 30_000) } });
  }
  return { job, outbox: { id: outbox.id } };
}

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
        errorCode: job.errorCode,
        costCredits: job.costCredits,
        attempts: job.attempts,
        stage: job.stage,
        progress: job.progress,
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
    const modelId = getString(body.modelId);
    const idempotencyKey = getIdempotencyKey(request, body);

    if (!projectId || !prompt) {
      return NextResponse.json({ error: 'projectId and prompt are required.' }, { status: 400 });
    }
    if (!modelId) {
      return NextResponse.json({ error: 'modelId is required.' }, { status: 400 });
    }

    const authorizedProject = await authorizeProjectAccess(user.id, projectId, 'project.write');

    // The local watermark engine is not a provider-backed model. Its only
    // runtime is worker-media, where @pilio/gemini-watermark-remover executes.
    // Do not route this identifier through the provider model catalog.
    const usesLocalWatermarkEngine = modelId === 'watermark-engine';
    const modelRecord = usesLocalWatermarkEngine ? null : await resolveModel(modelId);
    if (!usesLocalWatermarkEngine && !modelRecord) {
      return NextResponse.json({ error: 'Model is unavailable.' }, { status: 409 });
    }
    const costCredits = modelRecord?.creditCost ?? 0;
    const capability = usesLocalWatermarkEngine ? 'remove_visible_watermark' : modelRecord!.capability;

    // Abuse control for sensitive operations: visible-watermark removal is
    // gated per client IP to a small window so one actor cannot bulk-submit.
    if (capability === 'remove_visible_watermark') {
      const allowed = await checkAbuseLimit('watermark-remove', 60, 20, request);
      if (!allowed) {
        return NextResponse.json(
          { error: 'Too many watermark-removal requests. Please wait before retrying.' },
          { status: 429 },
        );
      }
    }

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

    const rawParameters = typeof body.parameters === 'object' && body.parameters !== null
      ? body.parameters as Record<string, unknown>
      : {};

    const incomingRoutingMode = (body.routingMode as any) ?? (rawParameters.routingMode as any) ?? 'AI_ONLY';
    const routingMode = ['AI_ONLY', 'HUMAN_ONLY', 'AI_FALLBACK_TO_HUMAN', 'AI_WITH_HUMAN_REVIEW'].includes(incomingRoutingMode)
      ? incomingRoutingMode
      : 'AI_ONLY';

    // Visible-watermark removal is handled by the dedicated media engine path.
    if (capability === 'remove_visible_watermark') {
      const accepted = rawParameters.attestation_accepted === true || body.attestation_accepted === true;
      if (!accepted) {
        // Attestation failure MUST happen before any reservation or job creation.
        await prisma.auditLog.create({
          data: {
            actorId: user.id,
            action: 'watermark.attestation.rejected',
            entityType: 'job',
            entityId: projectId,
            metadata: { reason: 'missing_attestation' },
          },
        }).catch(() => undefined);
        return NextResponse.json(
          { error: 'You must confirm ownership or modification permission to remove a watermark.' },
          { status: 422 },
        );
      }

      const { job } = await createWatermarkJob({
        user,
        projectId,
        workspaceId: authorizedProject.workspaceId ?? null,
        body,
        rawParameters,
        idempotencyKey,
        ip: clientIp(request),
      });

      return NextResponse.json({ idempotent: false, job: serializeJob(job), disclosure: WATERMARK_DISCLOSURE }, { status: 201 });
    }

    const providerRequest = validateProviderRequest({
      prompt,
      inputAssetUrls: Array.isArray(body.inputAssetUrls) ? body.inputAssetUrls.filter((value) => typeof value === 'string') : [],
      parameters: rawParameters,
      userId: user.id,
      projectId,
      capability,
      modelName: modelId,
    });
    const jobInput = {
      ...providerRequest,
      idempotencyKey,
      ...(capability === 'remove_visible_watermark'
        ? {
            attestation: {
              accepted: true,
              policyVersion: 'dev-1',
              acceptedAt: new Date().toISOString(),
              clientIp: clientIp(request),
            },
          }
        : {}),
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
        routingMode,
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
