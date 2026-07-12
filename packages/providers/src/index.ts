import type {
  GenerateInput,
  GenerateOutput,
  ProviderAdapter,
  ProviderHealth,
  ProviderName,
} from './types.js';

import { moderatePrompt } from '@iss/shared';
import type { Capability } from '@iss/shared';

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

export class DisabledAdapter {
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

class MockAdapter implements ProviderAdapter {
  readonly name: ProviderName = 'mock';

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const request = validateProviderRequest(input);
    const moderation = moderatePrompt(request.prompt);

    if (!moderation.allowed) {
      throw new Error(`prompt rejected: ${moderation.reasons.join(', ')}`);
    }

    return {
      provider: this.name,
      outputUrls: ['mock://asset/generated'],
      raw: { seed: request.parameters.seed ?? 1 },
    };
  }

  async health(): Promise<ProviderHealth> {
    return { provider: this.name, ok: true, latencyMs: 1 };
  }
}

export function getProvider(name: ProviderName = 'mock'): ProviderAdapter {
  if (name === 'mock') {
    return new MockAdapter();
  }

  throw new Error(`unsupported provider ${name}`);
}

export type {
  GenerateInput,
  GenerateOutput,
  ProviderAdapter,
  ProviderHealth,
  ProviderName,
} from './types.js';
