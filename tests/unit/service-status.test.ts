import { describe, expect, it, vi } from 'vitest';

const pgMock = vi.fn().mockResolvedValue([{ ok: 1 }]);
const redisMock = vi.fn().mockResolvedValue('PONG');
const s3Mock = vi.fn().mockResolvedValue(true);

vi.mock('@iss/db', () => ({
  default: {
    $queryRaw: vi.fn(async () => pgMock()),
    provider: { findMany: vi.fn(async () => []) },
    providerModel: { findMany: vi.fn(async () => []) },
  },
}));
vi.mock('ioredis', () => ({
  Redis: class {
    ping = vi.fn(async () => redisMock());
    quit = vi.fn(async () => undefined);
    on = vi.fn();
  },
}));
vi.mock('@iss/storage', () => ({
  checkStorageAccess: vi.fn(async () => {
    await s3Mock();
  }),
}));
vi.mock('@iss/queue', () => ({
  QueueName: { generation: 'generation', media: 'media', system: 'system' },
  getQueue: vi.fn(() => ({
    getJobCounts: vi.fn(async () => ({ waiting: 0 })),
    getWorkers: vi.fn(async () => [{ id: 'worker-1' }]),
    close: vi.fn(async () => undefined),
  })),
}));

import {
  DEGRADED_THRESHOLD_MS,
  PROBE_TIMEOUT_MS,
  REQUIRED_CAPABILITIES,
  buildSummary,
  capabilityLabel,
  classifyProbeResult,
  collectServiceStatus,
  runProbe,
} from '../../applications/web/src/lib/service-status';

describe('classifyProbeResult', () => {
  it('returns operational for fast successful probes', () => {
    expect(classifyProbeResult({ ok: true, latencyMs: 25 })).toBe('operational');
  });

  it('returns degraded when latency exceeds the threshold', () => {
    expect(classifyProbeResult({ ok: true, latencyMs: DEGRADED_THRESHOLD_MS + 1 })).toBe('degraded');
  });

  it('returns down when the probe failed', () => {
    expect(classifyProbeResult({ ok: false, latencyMs: 12, message: 'boom' })).toBe('down');
  });

  it('returns disabled when the probe reports a disabled dependency', () => {
    expect(classifyProbeResult({ ok: true, latencyMs: 1, message: 'disabled' })).toBe('disabled');
    expect(classifyProbeResult({ ok: true, latencyMs: 1, message: '  DISABLED ' })).toBe('disabled');
  });

  it('returns not-configured when no dependency is registered', () => {
    expect(classifyProbeResult({ ok: false, latencyMs: 1, message: 'not-configured' })).toBe(
      'not-configured',
    );
  });
});

describe('runProbe', () => {
  it('returns the probe result on success', async () => {
    const result = await runProbe(async () => ({ ok: true, latencyMs: 5 }));
    expect(result.ok).toBe(true);
    expect(result.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it('converts thrown errors into a down result with the error message', async () => {
    const result = await runProbe(async () => {
      throw new Error('connection refused');
    });
    expect(result.ok).toBe(false);
    expect(result.message).toBe('connection refused');
  });

  it('times out slow probes within the configured budget', async () => {
    const result = await runProbe(async () => {
      await new Promise((resolve) => setTimeout(resolve, PROBE_TIMEOUT_MS + 100));
      return { ok: true, latencyMs: 0 };
    });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('probe timeout');
  });
});

describe('buildSummary', () => {
  it('counts rows by state', () => {
    const summary = buildSummary([
      { id: 'a', group: 'infrastructure', label: 'a', detail: '', state: 'operational', checkedAt: '' },
      { id: 'b', group: 'runtime', label: 'b', detail: '', state: 'operational', checkedAt: '' },
      { id: 'c', group: 'capability', label: 'c', detail: '', state: 'down', checkedAt: '' },
      { id: 'd', group: 'capability', label: 'd', detail: '', state: 'not-configured', checkedAt: '' },
    ]);
    expect(summary.operational).toBe(2);
    expect(summary.down).toBe(1);
    expect(summary['not-configured']).toBe(1);
    expect(summary.degraded).toBe(0);
    expect(summary.disabled).toBe(0);
  });
});

describe('capability coverage', () => {
  it('uses the request origin for an API-triggered web probe', async () => {
    const previousBaseUrl = process.env.APP_BASE_URL;
    const originalFetch = globalThis.fetch;
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    process.env.APP_BASE_URL = 'http://status-target.test:3111';
    globalThis.fetch = fetchMock as typeof fetch;

    try {
      await collectServiceStatus({ webApiBaseUrl: 'http://request-origin.test:3001' });
      expect(fetchMock).toHaveBeenCalledWith(
        'http://request-origin.test:3001/api/health?full=1',
        expect.any(Object),
      );
    } finally {
      globalThis.fetch = originalFetch;
      if (previousBaseUrl === undefined) delete process.env.APP_BASE_URL;
      else process.env.APP_BASE_URL = previousBaseUrl;
    }
  });

  it('advertises every required capability including STT', () => {
    expect(REQUIRED_CAPABILITIES).toContain('speech_to_text');
    expect(REQUIRED_CAPABILITIES).toContain('text_to_audio');
    expect(REQUIRED_CAPABILITIES).toContain('text_generation');
  });

  it('returns human friendly labels for known capabilities', () => {
    expect(capabilityLabel('text_to_audio')).toContain('TTS');
    expect(capabilityLabel('speech_to_text')).toContain('STT');
    expect(capabilityLabel('unknown_capability')).toBe('unknown_capability');
  });

  it('probes every required target and aggregates a summary', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ ok: true, status: 'operational' }), { status: 200 })) as typeof fetch;
    try {
      const report = await collectServiceStatus();
      const ids = report.rows.map((row) => row.id);

      // Infrastructure probes.
      expect(ids).toContain('postgres');
      expect(ids).toContain('redis');
      expect(ids).toContain('object_storage');

      // Runtime probes.
      expect(ids).toContain('web_api');
      expect(ids).toContain('workers:generation');
      expect(ids).toContain('workers:media');
      expect(ids).toContain('workers:system');
      for (const capability of REQUIRED_CAPABILITIES) {
        expect(ids).toContain(`capability:${capability}`);
      }

      const totals = Object.values(report.summary).reduce((acc, n) => acc + n, 0);
      expect(totals).toBe(report.rows.length);
      expect(typeof report.generatedAt).toBe('string');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
