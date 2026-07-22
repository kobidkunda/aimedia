/**
 * Web Worker that drives the in-browser watermark-removal pipeline.
 *
 * It is imported directly by WatermarkWorkflow and communicates with the main
 * thread using a strict typed postMessage envelope defined in
 * `@iss/contracts/watermark-browser-protocol`.
 */
/// <reference lib="webworker" />

import {
  WATERMARK_ENGINE_PACKAGE,
  WATERMARK_ENGINE_VERSION,
  WatermarkWorkerEvent,
  WatermarkWorkerRequest,
  type WatermarkWorkerStage,
} from '@iss/contracts/watermark-browser-protocol';

import {
  hashBrowserUserAgent,
  removeImageWatermarkInBrowser,
} from '@iss/watermark-engine/browser';

declare const self: DedicatedWorkerGlobalScope;

function emit(event: WatermarkWorkerEvent, transfer?: Transferable[]): void {
  self.postMessage(event, transfer ?? []);
}

function progress(jobId: string, stage: WatermarkWorkerStage, progress: number): void {
  emit({ type: 'progress', jobId, stage, progress });
}

async function handleImage(req: Extract<WatermarkWorkerRequest, { type: 'processImage' }>): Promise<void> {
  progress(req.jobId, 'decoding', 10);
  try {
    const result = await removeImageWatermarkInBrowser({
      bytes: req.inputBytes,
      mimeType: req.mimeType,
      outputFormat: req.outputFormat as 'png' | 'jpeg' | 'webp',
    });
    progress(req.jobId, 'patching', 70);
    progress(req.jobId, 'encoding', 90);
    emit(
      {
        type: 'complete',
        jobId: req.jobId,
        inputKind: 'image',
        output: {
          applied: result.applied,
          confidence: result.detection.confidence,
          width: result.width,
          height: result.height,
          durationMs: null,
          outputMimeType: result.mimeType,
          outputChecksum: result.checksum,
          outputBytes: result.bytes.length,
          detection: result.detection,
          metrics: {
            insideMaskChanged: result.insideMaskChanged,
            outputChecksumDiffers: result.outputChecksumDiffers,
            blank: result.blank,
            transparent: result.transparent,
          },
          capturedAt: new Date().toISOString(),
          userAgentHash: await hashBrowserUserAgent(self.navigator.userAgent),
        },
        outputBytes: result.bytes,
        outputMimeType: result.mimeType,
      },
      [result.bytes.buffer],
    );
    progress(req.jobId, 'succeeded', 100);
  } catch (err) {
    emit({
      type: 'failed',
      jobId: req.jobId,
      code: 'browser_image_failed',
      message: err instanceof Error ? err.message : 'Browser image removal failed',
    });
    progress(req.jobId, 'failed', 0);
  }
}

self.addEventListener('message', (event: MessageEvent<WatermarkWorkerRequest>) => {
  const req = WatermarkWorkerRequest.parse(event.data);
  if (req.type === 'processImage') {
    void handleImage(req);
  } else if (req.type === 'cancel') {
    // Cancellation is observed by terminating the worker; the main thread will
    // spawn a fresh one on the next attempt.
    self.close();
  }
});
