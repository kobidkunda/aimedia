import { describe, expect, it } from 'vitest';

import { jobQueueRouting } from '../../applications/web/src/lib/job-queue-routing';

describe('jobQueueRouting', () => {
  it('routes watermark image removal to the isolated image queue', () => {
    expect(jobQueueRouting('MEDIA_PROCESS', {
      operation: 'remove_visible_watermark',
      inputKind: 'image',
    })).toEqual({ queueName: 'watermark-image', jobName: 'watermark', isWatermarkRemoval: true });
  });

  it('routes ordinary media work to the media queue', () => {
    expect(jobQueueRouting('MEDIA_PROCESS', { operation: 'transcode_video' }))
      .toEqual({ queueName: 'media', jobName: 'media', isWatermarkRemoval: false });
  });
});
