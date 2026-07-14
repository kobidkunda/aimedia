export type ProviderName = 'mock' | string;

export type CapabilityKind =
  | 'text_to_image'
  | 'image_to_image'
  | 'text_to_video'
  | 'image_to_video'
  | 'upscale'
  | 'inpaint'
  | 'remove_visible_watermark'
  | 'background_remove'
  | 'transcode'
  | 'smart_join'
  | 'text_generation'
  | 'text_to_audio';

export interface GenerateInput {
  prompt: string;
  inputAssetUrls?: string[];
  parameters?: Record<string, unknown>;
  userId?: string;
  projectId?: string;
  capability?: string;
  modelName?: string;
  referenceId?: string;
}

export interface GenerateOutput {
  provider: ProviderName;
  modelName?: string;
  outputUrls: string[];
  raw?: unknown;
}

export interface ProviderHealth {
  provider: ProviderName;
  ok: boolean;
  latencyMs: number;
}

export type AdapterAuthType = 'bearer' | 'apikey' | 'basic' | 'none';

export interface AdapterConfig {
  name: ProviderName;
  kind: string;
  baseUrl?: string;
  apiKey?: string;
  authType: AdapterAuthType;
  customHeaders?: Record<string, string>;
  timeoutMs?: number;
  maxRetries?: number;
  region?: string;
  modelName?: string;
  capability?: CapabilityKind;
  requestTemplate?: Record<string, unknown>;
  responseMapping?: Record<string, string>;
  poll?: { urlTemplate?: string; statusPath?: string; outputPath?: string; intervalMs?: number; timeoutMs?: number };
  webhook?: { path?: string };
}

export interface ProviderAdapter {
  name: ProviderName;
  generate(input: GenerateInput): Promise<GenerateOutput>;
  health(): Promise<ProviderHealth>;
  estimateCredits(input: GenerateInput): number;
}
