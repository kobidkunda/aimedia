import { moderatePrompt } from '@iss/shared';
import type { Capability } from '@iss/shared';

import { buildAdapterConfig, createAdapter, type ResolvedProvider } from './registry.js';
import type {
  AdapterConfig,
  GenerateInput,
  GenerateOutput,
  ProviderAdapter,
  ProviderHealth,
  ProviderName,
} from './types.js';

const UNSAFE_PROMPT_PATTERN = /\b(?:non[-\s]?consensual|sexualized minor|csam|revenge porn)\b/i;

export function validateProviderRequest(input: GenerateInput): GenerateInput {
  const prompt = input.prompt.trim();

  if (!prompt) {
    throw new Error('prompt is required');
  }

  if (UNSAFE_PROMPT_PATTERN.test(prompt)) {
    throw new Error('unsafe prompt');
  }

  return {
    ...input,
    prompt,
    inputAssetUrls: input.inputAssetUrls ?? [],
    parameters: input.parameters ?? {},
  };
}

/**
 * In-memory dev adapter used only when no real provider is configured. It is
 * never selected in production where a registry-backed provider must exist.
 */
export class MockAdapter implements ProviderAdapter {
  readonly name: ProviderName = 'mock';

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const request = validateProviderRequest(input);
    const moderation = moderatePrompt(request.prompt);

    if (!moderation.allowed) {
      throw new Error(`prompt rejected: ${moderation.reasons.join(', ')}`);
    }

    const capability = request.capability ?? 'text_to_image';
    return {
      provider: this.name,
      modelName: request.modelName ?? 'mock',
      outputUrls: [`mock://asset/${capability}/${request.referenceId ?? 'generated'}`],
      raw: { seed: (request.parameters ?? {}).seed ?? 1 },
    };
  }

  async health(): Promise<ProviderHealth> {
    return { provider: this.name, ok: true, latencyMs: 1 };
  }

  estimateCredits(): number {
    return 1;
  }
}

export class DisabledAdapter implements ProviderAdapter {
  readonly name: ProviderName;
  readonly capability: Capability;

  constructor(name: ProviderName, capability: Capability) {
    this.name = name;
    this.capability = capability;
  }

  estimateCredits(): number {
    return 0;
  }

  async run(_input: GenerateInput): Promise<GenerateOutput> {
    throw new Error(`provider ${this.name} disabled`);
  }

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    return this.run(input);
  }

  async health(): Promise<ProviderHealth> {
    return { provider: this.name, ok: false, latencyMs: 0 };
  }
}

export function getProvider(name: ProviderName = 'mock'): ProviderAdapter {
  if (name === 'mock') {
    return new MockAdapter();
  }

  throw new Error(`unsupported provider ${name}`);
}

export type { GenerateInput, GenerateOutput, ProviderAdapter, ProviderHealth, ProviderName } from './types.js';
export { buildAdapterConfig, createAdapter, type ResolvedProvider } from './registry.js';
export type { AdapterConfig, CapabilityKind } from './types.js';
export { OpenAICompatibleAdapter } from './adapters/openai-compatible.js';
export { GenericRestAdapter } from './adapters/generic-rest.js';
