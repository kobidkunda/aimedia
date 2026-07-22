export type WatermarkEngineErrorCode =
  | 'INVALID_MEDIA_TYPE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'WATERMARK_NOT_DETECTED'
  | 'OUTPUT_VALIDATION_FAILED'
  | 'VIDEO_PROCESSING_FAILED';

export class WatermarkEngineError extends Error {
  constructor(
    message: string,
    public readonly code: WatermarkEngineErrorCode,
    public readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'WatermarkEngineError';
  }
}
