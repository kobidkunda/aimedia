import { describe, expect, it } from 'vitest';

import { bucketForAssetStorageKey } from '@iss/storage';

describe('bucketForAssetStorageKey', () => {
  it('keeps browser-uploaded project assets in the assets bucket', () => {
    expect(bucketForAssetStorageKey('projects/project-1/assets/source.png')).toBe('assets');
  });

  it('routes generated media and exports to their durable buckets', () => {
    expect(bucketForAssetStorageKey('projects/project-1/generated/result.png')).toBe('generated');
    expect(bucketForAssetStorageKey('projects/project-1/exports/archive.mp4')).toBe('exports');
  });
});
