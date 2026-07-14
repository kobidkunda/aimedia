import prisma from '@iss/db';
import {
  buildAdapterConfig,
  createAdapter,
  validateProviderRequest,
  type GenerateInput,
  type GenerateOutput,
  type ProviderAdapter,
} from '@iss/providers';
import { getCreditBalance } from '@iss/billing';
import { moderatePrompt } from '@iss/shared';
import type { Capability } from '@iss/shared';
import logger from '@iss/observability';

export {
  getProvider,
  validateProviderRequest,
  type GenerateInput,
  type GenerateOutput,
  type ProviderAdapter,
  type ProviderHealth,
  type ProviderName,
} from '@iss/providers';

export interface RoutedProvider {
  providerId: string;
  providerName: string;
  modelId: string;
  modelName: string;
  capability: string;
  creditCost: number;
  adapter: ProviderAdapter;
}

export interface RouteOptions {
  capability: string;
  preferredModel?: string;
  userId?: string;
}

/**
 * Selects an eligible provider/model for a capability. Enforces enabled flags,
 * maintenance mode, open circuits and basic daily/monthly spend ceilings.
 * Returns null when no healthy, within-budget provider is available.
 */
export async function selectProvider(options: RouteOptions): Promise<RoutedProvider | null> {
  const models = await prisma.providerModel.findMany({
    where: {
      capability: options.capability,
      enabled: true,
      provider: {
        enabled: true,
        maintenanceMode: false,
        circuitOpen: false,
      },
    },
    include: { provider: true },
    orderBy: [{ creditCost: 'asc' }],
  });

  const candidate = options.preferredModel
    ? models.find((m) => m.name === options.preferredModel) ?? models[0]
    : models[0];

  if (!candidate) return null;

  const provider = candidate.provider;
  const now = new Date();
  const windowDate = now.toISOString().slice(0, 10);
  const dailyOk =
    provider.dailySpendLimitMinor == null ||
    provider.dailySpendMinor <= provider.dailySpendLimitMinor;
  const monthlyOk =
    provider.monthlySpendLimitMinor == null ||
    provider.monthlySpendMinor <= provider.monthlySpendLimitMinor;
  if (!dailyOk || !monthlyOk) return null;

  const config = buildAdapterConfig(
    {
      name: provider.name,
      kind: provider.kind,
      baseUrl: provider.baseUrl,
      encryptedApiKey: provider.encryptedApiKey,
      authType: provider.authType,
      customHeaders: provider.customHeaders,
      timeoutMs: provider.timeoutMs,
      maxRetries: provider.maxRetries,
      region: provider.region,
      encryptionKey: process.env.ENCRYPTION_KEY_BASE64 ?? '',
    },
    { name: candidate.name, capability: candidate.capability, config: candidate.config },
  );

  return {
    providerId: provider.id,
    providerName: provider.name,
    modelId: candidate.id,
    modelName: candidate.name,
    capability: candidate.capability,
    creditCost: candidate.creditCost,
    adapter: createAdapter(config),
  };
}

export interface SpendCheck {
  ok: boolean;
  balance: number;
  required: number;
}

export async function checkSpend(userId: string, required: number): Promise<SpendCheck> {
  const balance = await getCreditBalance(userId);
  return { ok: balance >= required, balance, required };
}

export interface GenerateRequest {
  prompt: string;
  inputAssetUrls?: string[];
  parameters?: Record<string, unknown>;
  userId: string;
  projectId?: string;
  capability: string;
  modelName?: string;
  referenceId?: string;
}

/**
 * Routes a generation request to the best eligible provider, estimates the
 * credit cost, and returns the routed plan plus a moderation decision. The
 * caller is responsible for reserving and settling credits around the actual
 * adapter call (see the generation worker).
 */
export async function planGeneration(request: GenerateRequest): Promise<{
  routed: RoutedProvider;
  moderation: { allowed: boolean; reasons: string[] };
  estimatedCredits: number;
}> {
  const moderated = moderatePrompt(request.prompt);
  if (!moderated.allowed) {
    throw Object.assign(new Error(`prompt rejected: ${moderated.reasons.join(', ')}`), {
      code: 'PROMPT_REJECTED',
    });
  }

  const routed = await selectProvider({
    capability: request.capability,
    userId: request.userId,
    ...(request.modelName ? { preferredModel: request.modelName } : {}),
  });

  if (!routed) {
    throw Object.assign(new Error('no eligible provider available for this capability'), {
      code: 'NO_PROVIDER',
    });
  }

  const estimatedCredits = routed.adapter.estimateCredits(request);
  return { routed, moderation: moderated, estimatedCredits };
}

export async function applyProviderOutcome(
  providerId: string,
  spentMinor: number,
): Promise<void> {
  const windowDate = new Date().toISOString().slice(0, 10);
  try {
    await prisma.provider.updateMany({
      where: { id: providerId, spendWindowDate: windowDate },
      data: { dailySpendMinor: { increment: spentMinor } },
    });
    await prisma.provider.updateMany({
      where: { id: providerId, spendWindowDate: { not: windowDate } },
      data: { dailySpendMinor: spentMinor, spendWindowDate: windowDate, monthlySpendMinor: { increment: spentMinor } },
    });
    // monthly accrual handled separately; keep simple increment for the window
    await prisma.provider.updateMany({
      where: { id: providerId },
      data: { monthlySpendMinor: { increment: spentMinor } },
    });
  } catch (err) {
    logger.warn({ err, providerId }, 'failed to record provider spend');
  }
}

export type { Capability };
export { ingestJobOutputs, type IngestOptions, type IngestResult } from './ingest.js';
