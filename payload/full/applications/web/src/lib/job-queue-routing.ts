import { QueueName } from '@iss/queue';

type JobQueueRouting = {
  queueName: QueueName;
  jobName: 'generate' | 'media' | 'watermark';
  isWatermarkRemoval: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isWatermarkRemoval(input: unknown): boolean {
  return isRecord(input) && input.operation === 'remove_visible_watermark';
}

export function jobQueueRouting(type: string, input: unknown): JobQueueRouting {
  if (type === 'MEDIA_PROCESS') {
    if (isWatermarkRemoval(input)) {
      const inputKind = isRecord(input) ? input.inputKind : undefined;
      return {
        queueName: inputKind === 'video' ? QueueName.watermarkVideo : QueueName.watermarkImage,
        jobName: 'watermark',
        isWatermarkRemoval: true,
      };
    }
    return { queueName: QueueName.media, jobName: 'media', isWatermarkRemoval: false };
  }

  return { queueName: QueueName.generation, jobName: 'generate', isWatermarkRemoval: false };
}
