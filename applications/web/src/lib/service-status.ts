import 'server-only';

/**
 * Live service-status probing for the admin console.
 *
 * Each probe is run in parallel with a per-probe timeout so a single slow
 * check can never freeze the page. Results are classified into one of:
 *
 * - operational     probe succeeded within the latency budget
 * - degraded        probe succeeded but exceeded DEGRADED_THRESHOLD_MS
 * - down            probe failed or timed out
 * - disabled        the dependency is intentionally turned off
 * - not-configured  no provider/dependency is registered for the row
 */

export const PROBE_TIMEOUT_MS = 5000;
export const DEGRADED_THRESHOLD_MS = 1000;

export type StatusState =
  | 'operational'
  | 'degraded'
  | 'down'
  | 'disabled'
  | 'not-configured';

export interface StatusRow {
  id: string;
  group: 'infrastructure' | 'runtime' | 'capability';
  label: string;
  detail: string;
  state: StatusState;
  latencyMs?: number;
  message?: string;
  checkedAt: string;
}

export interface ServiceStatusReport {
  generatedAt: string;
  rows: StatusRow[];
  summary: Record<StatusState, number>;
}

export interface ProbeResult {
  ok: boolean;
  latencyMs: number;
  message?: string;
}

export type Probe = () => Promise<ProbeResult>;

export function classifyProbeResult(result: ProbeResult): StatusState {
  const message = result.message?.trim().toLowerCase();
  if (message === 'disabled') return 'disabled';
  if (message === 'not-configured') return 'not-configured';
  if (!result.ok) return 'down';
  if (result.latencyMs > DEGRADED_THRESHOLD_MS) return 'degraded';
  return 'operational';
}

export async function runProbe(probe: Probe): Promise<
ProbeResult> {
  const start = Date.now();
  try {
    const result = await withTimeout(probe(), PROBE_TIMEOUT_MS);
    return result;
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`probe timeout after ${ms}ms`)), ms);
    });
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function buildSummary(rows: StatusRow[]): Record<StatusState, number> {
  const summary: Record<StatusState, number> = {
    operational: 0,
    degraded: 0,
    down: 0,
    disabled: 0,
    'not-configured': 0,
  };
  for (const row of rows) {
    summary[row.state] += 1;
  }
  return summary;
}

/**
 * Capabilities the platform promises to support. When no provider/model is
 * registered for a given capability, the admin page shows it as
 * `not-configured` so the gap is visible instead of silently hidden.
 */
export const REQUIRED_CAPABILITIES: ReadonlyArray<string> = [
  'text_generation',
  'text_to_image',
  'image_to_image',
  'text_to_video',
  'image_to_video',
  'text_to_audio',
  'speech_to_text',
];

export function capabilityLabel(capability: string): string {
  switch (capability) {
    case 'text_generation':
      return 'LLM / text generation';
    case 'text_to_image':
      return 'Text-to-image';
    case 'image_to_image':
      return 'Image-to-image (edit / upscale / inpaint)';
    case 'text_to_video':
      return 'Text-to-video';
    case 'image_to_video':
      return 'Image-to-video';
    case 'text_to_audio':
      return 'Text-to-speech / voiceover (TTS)';
    case 'speech_to_text':
      return 'Speech-to-text (STT)';
    default:
      return capability;
  }
}

/**
 * Orchestrates every probe in parallel and produces a unified
 * `ServiceStatusReport`. The orchestrator never throws; a failing probe is
 * reported as a `down` row and logged through `@iss/observability`.
 */
import prismaDefault from '@iss/db';
import { Redis as IORedis } from 'ioredis';
import { getQueue, QueueName } from '@iss/queue';
import { checkStorageAccess } from '@iss/storage';
import logger from '@iss/observability';

import { buildAdapterConfig, createAdapter } from '@iss/providers';

type PrismaLike = typeof prismaDefault;
type RedisLike = Pick<IORedis, 'ping' | 'quit'>;

const prisma: PrismaLike = prismaDefault;

function getRedisClient(): RedisLike {
  const client = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    retryStrategy: () => null,
  });
  if (process.env.NODE_ENV === 'test') {
    client.on('error', () => undefined);
  }
  return client;
}

async function withRedis<T>(fn: (redis: RedisLike) => Promise<T>): Promise<T> {
  const client = getRedisClient();
  try {
    return await fn(client);
  } finally {
    client.quit().catch(() => undefined);
  }
}

interface ProbeOutcome {
  ok: boolean;
  latencyMs: number;
  message?: string;
}

async function probePostgres(): Promise<ProbeOutcome> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

async function probeRedis(): Promise<ProbeOutcome> {
  const start = Date.now();
  try {
    await withRedis((client) => client.ping());
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

async function probeObjectStorage(): Promise<ProbeOutcome> {
  const start = Date.now();
  try {
    await checkStorageAccess('uploads');
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

async function probeWebApi(): Promise<ProbeOutcome> {
  const start = Date.now();
  const base = process.env.APP_URL ?? 'http://127.0.0.1:3000';
  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/api/health?full=1`, {
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    const body = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    return {
      ok: Boolean(res.ok && body?.ok),
      latencyMs: Date.now() - start,
      message: res.ok ? undefined : `status ${res.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

async function probeHttpUrl(url: string, expectedOk = true): Promise<ProbeOutcome> {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      redirect: 'manual',
    });
    const ok = expectedOk ? res.ok : res.status < 500;
    return {
      ok,
      latencyMs: Date.now() - start,
      message: ok ? undefined : `status ${res.status}`,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

async function probeQueue(name: QueueName): Promise<ProbeOutcome> {
  const start = Date.now();
  const queue = getQueue(name);
  try {
    await queue.getJobCounts();
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  } finally {
    await queue.close().catch(() => undefined);
  }
}

async function probeWorkers(name: QueueName): Promise<ProbeOutcome> {
  const start = Date.now();
  const queue = getQueue(name);
  try {
    const workers = await queue.getWorkers();
    return {
      ok: workers.length > 0,
      latencyMs: Date.now() - start,
      message: workers.length > 0 ? `${workers.length} worker(s) connected` : 'no workers connected',
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  } finally {
    await queue.close().catch(() => undefined);
  }
}

async function probeProvider(providerId: string): Promise<ProbeOutcome> {
  const start = Date.now();
  try {
    const records = await prisma.provider.findMany({
      where: { id: providerId },
      include: { models: { take: 1 } },
    });
    const record = records[0];
    if (!record) {
      return { ok: false, latencyMs: Date.now() - start, message: 'not-configured' };
    }
    if (!record.enabled) {
      return { ok: true, latencyMs: Date.now() - start, message: 'disabled' };
    }
    const model = record.models[0] ?? null;
    const config = buildAdapterConfig(
      {
        name: record.name,
        kind: record.kind,
        baseUrl: record.baseUrl,
        encryptedApiKey: record.encryptedApiKey,
        authType: record.authType,
        customHeaders: record.customHeaders,
        timeoutMs: record.timeoutMs,
        maxRetries: record.maxRetries,
        region: record.region,
        encryptionKey: process.env.ENCRYPTION_KEY_BASE64 ?? '',
      },
      model ? { name: model.name, capability: model.capability, config: model.config } : null,
    );
    const adapter = createAdapter(config);
    const health = await adapter.health();
    return {
      ok: health.ok,
      latencyMs: Date.now() - start,
      message: health.ok ? undefined : 'provider unreachable',
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - start,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

interface ProviderLite {
  id: string;
  name: string;
  enabled: boolean;
  capability: string;
}

async function loadProviders(): Promise<ProviderLite[]> {
  try {
    const rows = await prisma.providerModel.findMany({
      include: { provider: { select: { id: true, name: true, enabled: true } } },
    });
    return rows.map((row) => ({
      id: row.provider.id,
      name: row.provider.name,
      enabled: row.provider.enabled,
      capability: row.capability,
    }));
  } catch (err) {
    logger.warn({ probe: 'loadProviders', err }, 'service_status_load_providers_failed');
    return [];
  }
}

export async function collectServiceStatus(): Promise<ServiceStatusReport> {
  const generatedAt = new Date().toISOString();

  const queueNames = Object.values(QueueName);

  const probes: Array<{ id: string; group: StatusRow['group']; label: string; detail: string; run: Probe }> = [
    { id: 'postgres', group: 'infrastructure', label: 'PostgreSQL', detail: 'Primary relational store', run: probePostgres },
    { id: 'redis', group: 'infrastructure', label: 'Redis', detail: 'Cache, queues, locks, rate limits', run: probeRedis },
    { id: 'object_storage', group: 'infrastructure', label: 'Object storage (MinIO/S3)', detail: 'Uploads, generated assets, invoices, exports', run: probeObjectStorage },
    {
      id: 'mailpit',
      group: 'infrastructure',
      label: 'Mailpit',
      detail: 'Docker development SMTP capture service',
      run: () =>
        process.env.NODE_ENV === 'production' && !process.env.MAILPIT_STATUS_URL
          ? Promise.resolve({ ok: true, latencyMs: 0, message: 'disabled' })
          : probeHttpUrl(process.env.MAILPIT_STATUS_URL ?? 'http://127.0.0.1:8025/api/v1/info'),
    },
    {
      id: 'adminer',
      group: 'infrastructure',
      label: 'Adminer',
      detail: 'Optional Docker database administration profile',
      run: () =>
        process.env.ADMINER_STATUS_URL
          ? probeHttpUrl(process.env.ADMINER_STATUS_URL, false)
          : Promise.resolve({ ok: true, latencyMs: 0, message: 'disabled' }),
    },
    {
      id: 'minio_init',
      group: 'infrastructure',
      label: 'MinIO bucket initializer',
      detail: 'One-shot Docker startup job; bucket access is verified by the MinIO/S3 probe',
      run: () => Promise.resolve({ ok: true, latencyMs: 0, message: 'disabled' }),
    },
    { id: 'web_api', group: 'runtime', label: 'Web API', detail: 'Public Next.js health endpoint', run: probeWebApi },
    ...queueNames.map((name) => ({
      id: `queue:${name}`,
      group: 'runtime' as const,
      label: `Queue · ${name}`,
      detail: 'BullMQ queue depth and reachability',
      run: () => probeQueue(name as QueueName),
    })),
    ...queueNames.map((name) => ({
      id: `workers:${name}`,
      group: 'runtime' as const,
      label: `Workers · ${name}`,
      detail: 'Connected BullMQ worker processes',
      run: () => probeWorkers(name as QueueName),
    })),
  ];

  const providers = await loadProviders();
  for (const provider of providers) {
    probes.push({
      id: `provider:${provider.id}`,
      group: 'capability',
      label: `Provider · ${provider.name}`,
      detail: provider.capability,
      run: () => probeProvider(provider.id),
    });
  }

  const results = await Promise.allSettled(probes.map((p) => runProbe(p.run)));

  const rows: StatusRow[] = results.map((outcome, index) => {
    const probe = probes[index]!;
    const checkedAt = new Date().toISOString();
    if (outcome.status === 'rejected') {
      logger.warn({ probe: probe.id, err: outcome.reason }, 'service_status_probe_rejected');
      return {
        id: probe.id,
        group: probe.group,
        label: probe.label,
        detail: probe.detail,
        state: 'down' as const,
        checkedAt,
        message: outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason),
      };
    }
    const result = outcome.value;
    const state = classifyProbeResult(result);
    if (state === 'down') {
      logger.warn(
        { probe: probe.id, err: result.message, latencyMs: result.latencyMs },
        'service_status_probe_failed',
      );
    }
    return {
      id: probe.id,
      group: probe.group,
      label: probe.label,
      detail: probe.detail,
      state,
      latencyMs: result.latencyMs,
      message: result.message,
      checkedAt,
    };
  });

  const capabilitiesByKind = new Map<string, ProviderLite[]>();
  for (const provider of providers) {
    const list = capabilitiesByKind.get(provider.capability) ?? [];
    list.push(provider);
    capabilitiesByKind.set(provider.capability, list);
  }

  const capabilityCheckedAt = new Date().toISOString();
  for (const capability of REQUIRED_CAPABILITIES) {
    const providersForCapability = capabilitiesByKind.get(capability) ?? [];
    if (providersForCapability.length === 0) {
      rows.push({
        id: `capability:${capability}`,
        group: 'capability',
        label: capabilityLabel(capability),
        detail: 'No provider registered for this capability',
        state: 'not-configured',
        checkedAt: capabilityCheckedAt,
      });
      continue;
    }
    const enabled = providersForCapability.filter((p) => p.enabled);
    if (enabled.length === 0) {
      rows.push({
        id: `capability:${capability}`,
        group: 'capability',
        label: capabilityLabel(capability),
        detail: `All ${providersForCapability.length} provider(s) are disabled`,
        state: 'disabled',
        checkedAt: capabilityCheckedAt,
      });
      continue;
    }
    const matchingRows = rows.filter((row) =>
      row.id.startsWith('provider:') && providersForCapability.some((p) => row.id === `provider:${p.id}`),
    );
    const anyDown = matchingRows.some((r) => r.state === 'down');
    const allDown = matchingRows.length > 0 && matchingRows.every((r) => r.state === 'down');
    const anyDegraded = matchingRows.some((r) => r.state === 'degraded');
    const aggregateState: StatusState = allDown
      ? 'down'
      : anyDown
        ? 'degraded'
        : anyDegraded
          ? 'degraded'
          : 'operational';
    rows.push({
      id: `capability:${capability}`,
      group: 'capability',
      label: capabilityLabel(capability),
      detail: `${enabled.length} of ${providersForCapability.length} provider(s) enabled`,
      state: aggregateState,
      latencyMs: matchingRows[0]?.latencyMs,
      checkedAt: capabilityCheckedAt,
    });
  }

  return {
    generatedAt,
    rows,
    summary: buildSummary(rows),
  };
}
