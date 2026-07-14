import loadEnv from '@iss/config';
import { authorizeAndClaimQueuedJob } from '@iss/auth';
import { planGeneration, applyProviderOutcome, type GenerateRequest } from '@iss/ai-gateway';
import { ingestJobOutputs } from '@iss/ai-gateway';
import { reserveCredits, releaseCreditReservation } from '@iss/billing';
import prisma from '@iss/db';
import type { Prisma } from '@prisma/client';
import logger from '@iss/observability';
import { makeWorker, QueueName, type GenerationJobData } from '@iss/queue';

const env = loadEnv();

function normalizeInput(input: unknown, ownerId: string, projectId: string, jobId: string): GenerateRequest {
  const value = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const prompt = typeof value.prompt === 'string' ? value.prompt : '';
  if (!prompt.trim()) throw new Error('generation job input.prompt is required');
  const rawAssetUrls = Array.isArray(value.inputAssetUrls) ? value.inputAssetUrls : [];
  const parameters = typeof value.parameters === 'object' && value.parameters !== null ? value.parameters as Record<string, unknown> : {};
  return {
    prompt,
    inputAssetUrls: rawAssetUrls.filter((item): item is string => typeof item === 'string'),
    parameters,
    userId: ownerId,
    projectId,
    capability: typeof value.capability === 'string' ? value.capability : 'text_to_image',
    ...(typeof value.modelName === 'string' ? { modelName: value.modelName } : typeof value.modelId === 'string' ? { modelName: value.modelId } : {}),
    referenceId: jobId,
  };
}

async function event(jobId: string, kind: string, message?: string, meta: Record<string, unknown> = {}) {
  await prisma.queueEvent.create({ data: { jobId, kind, message: message ?? null, meta: meta as Prisma.InputJsonValue } }).catch((err) => {
    logger.warn({ err, jobId, kind }, 'failed to record generation queue event');
  });
}

makeWorker(QueueName.generation, async (job) => {
  const record = await prisma.job.findUnique({ where: { id: job.data.jobId }, include: { project: true } });
  if (!record) throw new Error(`job ${job.data.jobId} not found`);
  if (record.status === 'SUCCEEDED' || record.status === 'CANCELLED') return;

  const claimed = await authorizeAndClaimQueuedJob({ jobId: job.data.jobId, authorization: job.data.authorization, ...(job.id ? { queuedJobId: job.id } : {}) });
  if (!claimed) return;
  await event(record.id, 'generation.running', 'Generation started', { bullJobId: job.id });

  const request = normalizeInput(record.input, record.project.ownerId, record.projectId, record.id);
  const plan = await planGeneration(request);
  const costCredits = Math.max(record.costCredits || 0, plan.estimatedCredits || plan.routed.creditCost || 1);

  const reservationRef = `reservation:${record.id}`;
  try {
    // Reserve funds exactly once. The reservation lowers the available balance
    // by costCredits; settle later converts it to a spend with no second debit.
    await reserveCredits(record.project.ownerId, costCredits, reservationRef, {
      jobId: record.id,
      workspaceId: record.project.workspaceId ?? null,
    });
    await event(record.id, 'credits.reserved', 'Credits reserved', { costCredits });

    const output = await plan.routed.adapter.generate({ ...request, modelName: plan.routed.modelName });
    await applyProviderOutcome(plan.routed.providerId, Number((request.parameters ?? {}).providerCostMinor ?? 0));

    // Record provider metadata on job before ingestion (non-final state).
    await prisma.job.update({
      where: { id: record.id },
      data: {
        providerId: plan.routed.providerId,
        modelId: plan.routed.modelName,
        costCredits,
        output: output as object,
      },
    });

    // Ingest outputs: stream → MinIO → Asset → settle credits → SUCCEEDED.
    const { assetIds, settled } = await ingestJobOutputs({
      jobId: record.id,
      userId: record.project.ownerId,
      projectId: record.projectId,
      workspaceId: record.project.workspaceId ?? null,
      outputUrls: output.outputUrls,
      capability: request.capability,
      costCredits,
      reservationRef,
    });

    await event(record.id, 'generation.succeeded', 'Generation completed', {
      provider: output.provider,
      outputs: output.outputUrls.length,
      assetIds,
      settled,
    });
  } catch (error) {
    await releaseCreditReservation(record.project.ownerId, costCredits, reservationRef).catch((refundError) => {
      logger.error({ err: refundError, jobId: record.id }, 'credit release failed');
    });

    await prisma.job.update({
      where: { id: record.id },
      data: { status: 'FAILED', error: error instanceof Error ? error.message : 'generation failed', finishedAt: new Date() },
    });
    await event(record.id, 'generation.failed', error instanceof Error ? error.message : 'Generation failed');
    throw error;
  }
}, env.JOB_CONCURRENCY_GENERATION);

logger.info({ concurrency: env.JOB_CONCURRENCY_GENERATION }, 'generation worker started');
