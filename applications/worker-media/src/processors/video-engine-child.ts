import { removeVideoWatermark } from '@iss/watermark-engine';

type VideoRequest = {
  inputPath: string;
  outputPath: string;
  mimeType: 'video/mp4' | 'video/webm' | 'video/quicktime';
  timeoutMs: number;
  videoBitrate?: number;
};

type ParentMessage = { type: 'process'; request: VideoRequest };

function positionOf(position: { x: number; y: number; width: number; height: number } | null): { x: number; y: number; w: number; h: number } | null {
  if (!position) return null;
  return { x: position.x, y: position.y, w: position.width, h: position.height };
}

process.on('message', async (message: ParentMessage) => {
  if (message.type !== 'process') return;

  try {
    const result = await removeVideoWatermark({
      inputPath: message.request.inputPath,
      outputPath: message.request.outputPath,
      mimeType: message.request.mimeType,
      timeoutMs: message.request.timeoutMs,
      ...(message.request.videoBitrate ? { videoBitrate: message.request.videoBitrate } : {}),
    });
    process.send?.({
      type: 'result',
      result: {
        mimeType: result.outputMimeType,
        applied: result.metadata.applied,
        skipReason: result.metadata.skipReason,
        confidence: null,
        position: positionOf(result.metadata.watermarkPosition),
        meta: result.rawMetadata,
        actualDenoiseBackend: result.metadata.actualDenoiseBackend,
        actualControls: result.metadata.actualControls,
        durationMs: result.metadata.durationMs,
      },
    });
  } catch (error) {
    process.send?.({
      type: 'error',
      error: error instanceof Error ? { message: error.message, stack: error.stack } : { message: 'Video watermark engine failed.' },
    });
  }
});
