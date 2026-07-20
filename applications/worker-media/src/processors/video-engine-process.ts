import { fork, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { CancellationError } from '@iss/media';

type VideoResult = {
  mimeType: string;
  applied: boolean;
  skipReason: string | null;
  confidence: number | null;
  position: { x: number; y: number; w: number; h: number } | null;
  meta: Record<string, unknown>;
  /**
   * Upstream `actualDenoiseBackend` reported by the engine, distinct from the
   * preset we requested. `null` when the engine did not surface one.
   */
  actualDenoiseBackend: string | null;
  /**
   * Upstream `actualControls` (e.g. anchor profile, alpha profile). Used for
   * the asset lineage so we can audit which canvas the engine actually used.
   */
  actualControls: Record<string, unknown> | null;
  /**
   * Wall-clock duration the engine spent producing the cleaned output, in
   * milliseconds, when it reported one.
   */
  durationMs: number | null;
};

type ChildMessage =
  | { type: 'result'; result: VideoResult }
  | { type: 'error'; error: { message: string; stack?: string } };

export type CancellableVideoProcessInput = {
  inputPath: string;
  outputPath: string;
  mimeType: 'video/mp4' | 'video/webm' | 'video/quicktime';
  timeoutMs: number;
  videoBitrate?: number;
  isCancelled: () => Promise<boolean>;
};

function childModulePath(): string {
  const current = fileURLToPath(import.meta.url);
  return current.replace(/video-engine-process\.(?:ts|js)$/, `video-engine-child${current.endsWith('.ts') ? '.ts' : '.js'}`);
}

async function stopChild(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.killed) return;
  child.kill('SIGTERM');
  await new Promise<void>((resolve) => {
    const forceStop = setTimeout(() => {
      if (child.exitCode === null && !child.killed) child.kill('SIGKILL');
      resolve();
    }, 2_000);
    child.once('exit', () => {
      clearTimeout(forceStop);
      resolve();
    });
  });
}

/**
 * The upstream video SDK owns its Playwright browser internally and has no
 * abort API. A dedicated child gives our cancellation and timeout paths a
 * process boundary that can terminate Chromium immediately.
 */
export async function runCancellableVideoEngine(input: CancellableVideoProcessInput): Promise<VideoResult> {
  const modulePath = childModulePath();
  const child = fork(modulePath, [], {
    stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    execArgv: modulePath.endsWith('.ts') ? ['--import', 'tsx'] : undefined,
  });

  let poll: NodeJS.Timeout | undefined;
  let timeout: NodeJS.Timeout | undefined;
  try {
    return await new Promise<VideoResult>((resolve, reject) => {
      let settled = false;
      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        if (poll) clearInterval(poll);
        if (timeout) clearTimeout(timeout);
        fn();
      };

      child.once('error', (error) => finish(() => reject(error)));
      child.once('exit', (code, signal) => {
        if (!settled) finish(() => reject(new Error(`Video watermark engine exited before responding (code ${code ?? 'null'}, signal ${signal ?? 'none'}).`)));
      });
      child.on('message', (message: ChildMessage) => {
        if (message.type === 'result') finish(() => resolve(message.result));
        if (message.type === 'error') finish(() => reject(Object.assign(new Error(message.error.message), { stack: message.error.stack })));
      });

      timeout = setTimeout(() => {
        finish(() => reject(Object.assign(new Error('Watermark processing timed out.'), { code: 'engine_timeout' })));
        void stopChild(child);
      }, input.timeoutMs);
      poll = setInterval(() => {
        void input.isCancelled().then((cancelled) => {
          if (!cancelled || settled) return;
          finish(() => reject(new CancellationError()));
          void stopChild(child);
        }).catch((error) => finish(() => reject(error)));
      }, 250);

      child.send({ type: 'process', request: {
        inputPath: input.inputPath,
        outputPath: input.outputPath,
        mimeType: input.mimeType,
        timeoutMs: input.timeoutMs,
        ...(input.videoBitrate ? { videoBitrate: input.videoBitrate } : {}),
      } });
    });
  } finally {
    if (poll) clearInterval(poll);
    if (timeout) clearTimeout(timeout);
    await stopChild(child);
  }
}
