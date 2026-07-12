import { describe, expect, it } from 'vitest';

import { validateProviderRequest } from '../../packages/providers/src/index.js';

describe('provider validation', () => {
  it('accepts safe prompts', () => {
    expect(
      validateProviderRequest({
        prompt: 'make mountains',
        inputAssetUrls: [],
        parameters: {},
        userId: 'u',
        projectId: 'p',
      }).prompt,
    ).toBe('make mountains');
  });

  it('rejects unsafe prompts', () => {
    expect(() =>
      validateProviderRequest({
        prompt: 'non consensual edit',
        inputAssetUrls: [],
        parameters: {},
        userId: 'u',
        projectId: 'p',
      }),
    ).toThrow('unsafe prompt');
  });
});
