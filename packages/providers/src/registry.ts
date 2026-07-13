import { decryptSecret } from '@iss/security';

import { OpenAICompatibleAdapter } from './adapters/openai-compatible.js';
import { GenericRestAdapter } from './adapters/generic-rest.js';
import type { AdapterConfig, CapabilityKind, ProviderAdapter } from './types.js';

export interface ResolvedProvider {
  record: {
    id: string;
    name: string;
    kind: string;
    enabled: boolean;
    dailySpendMinor: number;
    monthlySpendMinor: number;
    dailySpendLimitMinor: number | null;
    monthlySpendLimitMinor: number | null;
    circuitOpen: boolean;
    maintenanceMode: boolean;
    healthStatus: string;
  };
  model: {
    id: string;
    name: string;
    capability: string;
    creditCost: number;
    enabled: boolean;
  } | null;
  adapter: ProviderAdapter;
}

/**
 * Builds an adapter config from a database row, decrypting the stored API
 * key. All other fields come from the persisted provider configuration.
 */
export function buildAdapterConfig(
  record: {
    name: string;
    kind: string;
    baseUrl: string | null;
    encryptedApiKey: string | null;
    authType: string;
    customHeaders: unknown;
    timeoutMs: number;
    maxRetries: number;
    region: string | null;
    encryptionKey: string;
  },
  model: {
    name: string;
    capability: string;
    config: unknown;
  } | null,
): AdapterConfig {
  const apiKey = record.encryptedApiKey
    ? decryptSecret(record.encryptedApiKey, record.encryptionKey)
    : undefined;

  const modelConfig = (model?.config as Record<string, unknown>) ?? {};
  const providerConfig = (modelConfig as { provider?: Record<string, unknown> }).provider ?? {};
  const capability = (model?.capability ?? providerConfig.capability) as CapabilityKind | undefined;

  const headers = (record.customHeaders as Record<string, string>) ?? undefined;
  const requestTemplate = (providerConfig.requestTemplate as Record<string, unknown>) ?? undefined;
  const responseMapping = (providerConfig.responseMapping as Record<string, string>) ?? undefined;
  const poll = (providerConfig.poll as AdapterConfig['poll']) ?? undefined;
  const webhook = (providerConfig.webhook as AdapterConfig['webhook']) ?? undefined;

  return {
    name: record.name,
    kind: (providerConfig.kind as string) || record.kind,
    authType: record.authType as AdapterConfig['authType'],
    timeoutMs: record.timeoutMs,
    maxRetries: record.maxRetries,
    ...(record.baseUrl ? { baseUrl: record.baseUrl } : {}),
    ...(apiKey ? { apiKey } : {}),
    ...(headers ? { customHeaders: headers } : {}),
    ...(record.region ? { region: record.region } : {}),
    ...(model?.name ? { modelName: model.name } : {}),
    ...(capability ? { capability } : {}),
    ...(requestTemplate ? { requestTemplate } : {}),
    ...(responseMapping ? { responseMapping } : {}),
    ...(poll ? { poll } : {}),
    ...(webhook ? { webhook } : {}),
  };
}

export function createAdapter(config: AdapterConfig): ProviderAdapter {
  if (config.kind === 'openai-compatible') {
    return new OpenAICompatibleAdapter(config);
  }
  return new GenericRestAdapter(config);
}
