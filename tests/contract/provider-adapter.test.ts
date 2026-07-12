import { describe, expect, it } from 'vitest';

import { DisabledAdapter } from '../../packages/providers/src/index.js';

describe('provider adapter contract', () => {
  it('disabled adapter runs', async () => {
    const adapter = new DisabledAdapter('mock', 'text_to_image');

    expect(adapter.estimateCredits()).toBe(0);
    await expect(
      adapter.run({
        prompt: 'x',
        inputAssetUrls: [],
        parameters: {},
        userId: 'u',
        projectId: 'p',
      }),
    ).rejects.toThrow('disabled');
  });
});
