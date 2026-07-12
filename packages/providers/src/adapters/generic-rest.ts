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
        await new Promise((r) => setTimeout(r, 2 ** attempt * 250));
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

function resolveTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{([^}]+)\}/g, (_, key: string) => vars[key] ?? '');
}

function getPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => (acc as Record<string, unknown> | undefined)?.[key], obj);
}

/**
 * Generic adapter driven entirely by provider configuration. Supports
 * synchronous completion, async polling and webhook completion. No provider
 * specific code is required unless configuration cannot express the contract.
 */
export class GenericRestAdapter implements ProviderAdapter {
  readonly name: string;
  private config: AdapterConfig;

  constructor(config: AdapterConfig) {
    this.name = config.name;
    this.config = config;
  }

  estimateCredits(input: GenerateInput): number {
    const params = input.parameters ?? {};
    return Math.max(1, Number(params.creditEstimate ?? 5));
  }

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const base = this.config.baseUrl ?? '';
    const body = {
      prompt: input.prompt,
      inputs: input.inputAssetUrls,
      ...(this.config.requestTemplate ?? {}),
      ...(input.parameters ?? {}),
    };

    const signal = await withTimeout(this.config.timeoutMs ?? 120000);
    const submit = await fetchWithRetry(
      `${base}/v1/generate`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...authHeader(this.config), ...(this.config.customHeaders ?? {}) },
        body: JSON.stringify(body),
        signal,
      },
      this.config.maxRetries ?? 3,
    );

    if (!submit.ok) {
      const text = await submit.text().catch(() => '');
      throw new Error(`provider ${this.name} submit failed: ${submit.status} ${text.slice(0, 200)}`);
    }

    const submitJson = (await submit.json()) as Record<string, unknown>;
    const status = String(submitJson.status ?? 'succeeded');

    if (status === 'succeeded') {
      const urls = this.collectUrls(submitJson);
      return { provider: this.name, outputUrls: urls, ...(this.config.modelName ? { modelName: this.config.modelName } : {}), raw: submitJson };
    }

    if (status === 'failed') {
      throw new Error(`provider ${this.name} reported failure: ${String(submitJson.error ?? '')}`);
    }

    return this.poll(base, submitJson, input);
  }

  private collectUrls(payload: unknown): string[] {
    const map = this.config.responseMapping ?? {};
    const outPath = map.outputPath ?? 'output.urls';
    const value = getPath(payload, outPath);
    if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string');
    if (typeof value === 'string') return [value];
    return [];
  }

  private async poll(base: string, submitJson: Record<string, unknown>, input: GenerateInput): Promise<GenerateOutput> {
    const pollCfg = this.config.poll ?? {};
    const jobId = String(submitJson.id ?? input.referenceId ?? '');
    const urlTemplate = pollCfg.urlTemplate ?? `/v1/generate/{id}`;
    const interval = pollCfg.intervalMs ?? 3000;
    const timeoutMs = pollCfg.timeoutMs ?? 600000;
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, interval));
      const signal = await withTimeout(10000);
      const res = await fetchWithRetry(resolveTemplate(`${base}${urlTemplate}`, { id: jobId }), {
        method: 'GET',
        headers: { ...authHeader(this.config), ...(this.config.customHeaders ?? {}) },
        signal,
      }, 1);
      const json = (await res.json()) as Record<string, unknown>;
      const status = String(json.status ?? 'pending');
      if (status === 'succeeded') {
        return { provider: this.name, outputUrls: this.collectUrls(json), ...(this.config.modelName ? { modelName: this.config.modelName } : {}), raw: json };
      }
      if (status === 'failed') {
        throw new Error(`provider ${this.name} job failed: ${String(json.error ?? '')}`);
      }
    }

    throw new Error(`provider ${this.name} timed out polling job ${jobId}`);
  }

  async health(): Promise<ProviderHealth> {
    const start = Date.now();
    try {
      const signal = await withTimeout(5000);
      await fetchWithRetry(`${this.config.baseUrl ?? ''}/health`, { method: 'GET', headers: authHeader(this.config), signal }, 1);
      return { provider: this.name, ok: true, latencyMs: Date.now() - start };
    } catch {
      return { provider: this.name, ok: false, latencyMs: Date.now() - start };
    }
  }
}
