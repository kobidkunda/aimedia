export type ProviderName = 'mock';

export interface GenerateInput {
  prompt: string;
  inputAssetUrls: string[];
  parameters: Record<string, unknown>;
  userId?: string;
  projectId?: string;
}

export interface GenerateOutput {
  provider: ProviderName;
  outputUrls: string[];
  raw?: unknown;
}

export interface ProviderHealth {
  provider: ProviderName;
  ok: boolean;
  latencyMs: number;
}

export interface ProviderAdapter {
  name: ProviderName;
  generate(input: GenerateInput): Promise<GenerateOutput>;
  health(): Promise<ProviderHealth>;
}
