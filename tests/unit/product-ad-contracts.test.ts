import { describe, expect, it } from 'vitest';

import {
  ProductAdDraftPayload,
  createEmptyProductAdDraft,
  parseProductAdDraftPayload,
} from '@iss/contracts';

describe('product ad draft contract', () => {
  it('creates a resumable draft with the required workflow sections', () => {
    const draft = createEmptyProductAdDraft();

    expect(draft.step).toBe('Product');
    expect(draft.product.name).toBe('');
    expect(draft.campaign.platform).toBe('instagram-reel');
    expect(draft.concepts).toEqual([]);
    expect(draft.storyboard.scenes).toEqual([]);
    expect(draft.generation.jobs).toEqual([]);
    expect(draft.exportSettings.resolution).toBe('720p');
  });

  it('rejects malformed persisted state instead of trusting database JSON', () => {
    expect(() => parseProductAdDraftPayload({ product: { name: 42 } })).toThrow();
    expect(ProductAdDraftPayload.safeParse(createEmptyProductAdDraft()).success).toBe(true);
  });

  it('keeps scene lineage fields nullable for drafts before generation', () => {
    const draft = createEmptyProductAdDraft();
    draft.storyboard.scenes.push({
      id: 'scene-1',
      title: 'Hook',
      prompt: 'Show the product.',
      duration: '3s',
      model: 'mock-video-model',
      cost: 20,
      capability: 'text_to_video',
      locked: false,
      approved: false,
      jobId: null,
      outputAssetId: null,
    });

    expect(parseProductAdDraftPayload(draft).storyboard.scenes[0]?.jobId).toBeNull();
  });
});
