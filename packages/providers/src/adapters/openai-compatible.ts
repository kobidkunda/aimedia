import type { AdapterConfig, GenerateInput, GenerateOutput, ProviderAdapter, ProviderHealth } from '../types.js';

function authHeader(config: AdapterConfig): Record<string, string> {
  switch (config.authType) {
    case 'bearer':
      return { Authorization: `Bearer ${config.apiKey ?? ''}` };
    case 'apikey':
      return { 'X-API-Key': config.apiKey ?? '' };
    case 'basic':
      return { Authorization: `Basic ${config.apiKey ?? ''}` };
    default:
      return {};
  }
}

async function withTimeout(ms: number): Promise<AbortSignal> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  controller.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  return controller.signal;
}

async function fetchWithRetry(url: string, init: RequestInit, maxRetries: number): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.status >= 500 || res.status === 429) {
        lastError = new Error(`provider returned ${res.status}`);
        const retryAfter = Number(res.headers.get('retry-after') ?? '0');
        await new Promise((r) => setTimeout(r, retryAfter > 0 ? retryAfter * 1000 : 2 ** attempt * 250));
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, 2 ** attempt * 250));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('provider request failed');
}

function buildImagePayload(input: GenerateInput, config: AdapterConfig): Record<string, unknown> {
  const params = input.parameters ?? {};
  const payload: Record<string, unknown> = {
    prompt: input.prompt,
    model: config.modelName ?? params.model ?? 'dall-e-3',
    n: Number(params.count ?? 1),
    size: params.size ?? '1024x1024',
    response_format: 'url',
  };
  if ((input.inputAssetUrls ?? []).length > 0 && params.image) {
    payload.image = params.image;
    payload.mask = params.mask;
  }
  return { ...(config.requestTemplate ?? {}), ...payload };
}

function buildChatPayload(input: GenerateInput, config: AdapterConfig): Record<string, unknown> {
  const params = input.parameters ?? {};
  return {
    model: config.modelName ?? params.model ?? 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a media production assistant.' },
      { role: 'user', content: input.prompt },
    ],
    temperature: Number(params.temperature ?? 0.7),
    max_tokens: Number(params.maxTokens ?? 1024),
    parameters: params,
    ...(config.requestTemplate ?? {}),
  };
}

function extractUrls(body: unknown, config: AdapterConfig): string[] {
  const map = config.responseMapping ?? {};
  const data = (body as { data?: Array<{ url?: string }>; choices?: Array<{ message?: { content?: string } }> }) ?? {};
  if (Array.isArray(data.data)) {
    return data.data.map((item) => item.url).filter((url): url is string => typeof url === 'string');
  }
  if (Array.isArray(data.choices) && map.outputPath === 'text') {
    return data.choices.map((c) => c.message?.content ?? '').filter(Boolean);
  }
  return [];
}

export class OpenAICompatibleAdapter implements ProviderAdapter {
  readonly name: string;
  private config: AdapterConfig;

  constructor(config: AdapterConfig) {
    this.name = config.name;
    this.config = config;
  }

  estimateCredits(input: GenerateInput): number {
    const params = input.parameters ?? {};
    if (this.config.capability === 'text_generation') {
      return Math.max(1, Math.ceil(Number(params.maxTokens ?? 1024) / 1000));
    }
    if (this.config.capability === 'text_to_audio') {
      return 12;
    }
    if (this.config.capability === 'remove_visible_watermark') {
      return 6;
    }
    if (this.config.capability === 'background_remove') {
      return 5;
    }
    return Math.max(1, Number(params.count ?? 1)) * (this.config.capability === 'text_to_video' ? 20 : 5);
  }

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const base = this.config.baseUrl ?? 'https://api.openai.com/v1';
    const isImage = this.config.capability === 'text_to_image' || this.config.capability === 'image_to_image';
    const isWatermarkRemove = this.config.capability === 'remove_visible_watermark';
    const isBackgroundRemove = this.config.capability === 'background_remove';

    let endpoint = '';
    if (isWatermarkRemove) {
      endpoint = `${base}/images/watermark-remove`;
    } else if (isBackgroundRemove) {
      endpoint = `${base}/images/background-remove`;
    } else if (isImage) {
      endpoint = `${base}/images/generations`;
    } else {
      endpoint = `${base}/chat/completions`;
    }

    let payload;
    if (isWatermarkRemove) {
      payload = {
        model: this.config.modelName ?? input.parameters?.model ?? 'mock-watermark-remove',
        attestation_accepted: input.parameters?.attestation_accepted ?? true,
        input_image: input.inputAssetUrls?.[0],
        inputKind: input.parameters?.inputKind ?? 'image',
        mask: input.parameters?.mask,
        regions: input.parameters?.regions,
        ...(this.config.requestTemplate ?? {}),
      };
    } else if (isBackgroundRemove) {
      payload = {
        model: this.config.modelName ?? input.parameters?.model ?? 'mock-bg-remove',
        input_image: input.inputAssetUrls?.[0],
        options: input.parameters?.options,
        ...(this.config.requestTemplate ?? {}),
      };
    } else if (isImage) {
      payload = buildImagePayload(input, this.config);
    } else {
      payload = buildChatPayload(input, this.config);
    }

    const signal = await withTimeout(this.config.timeoutMs ?? 120000);
    const res = await fetchWithRetry(
      endpoint,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...authHeader(this.config), ...(this.config.customHeaders ?? {}) },
        body: JSON.stringify(payload),
        signal,
      },
      this.config.maxRetries ?? 3,
    );

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`provider ${this.name} failed: ${res.status} ${text.slice(0, 200)}`);
    }

    const body = (await res.json()) as unknown;
    const urls = extractUrls(body, this.config);
    if (urls.length === 0) {
      throw new Error(`provider ${this.name} returned no output urls`);
    }

    return {
      provider: this.name,
      outputUrls: urls,
      ...(this.config.modelName ? { modelName: this.config.modelName } : {}),
      ...(body !== undefined ? { raw: body } : {}),
    };
  }

  async health(): Promise<ProviderHealth> {
    const start = Date.now();
    try {
      const signal = await withTimeout(5000);
      await fetchWithRetry(
        `${this.config.baseUrl ?? 'https://api.openai.com/v1'}/models`,
        { method: 'GET', headers: authHeader(this.config), signal },
        this.config.maxRetries ?? 1,
      );
      return { provider: this.name, ok: true, latencyMs: Date.now() - start };
    } catch {
      return { provider: this.name, ok: false, latencyMs: Date.now() - start };
    }
  }
}
