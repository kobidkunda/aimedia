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
