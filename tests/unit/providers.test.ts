import { describe, expect, it, vi } from 'vitest';

import { validateProviderRequest, OpenAICompatibleAdapter } from '../../packages/providers/src/index.js';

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

describe('OpenAICompatibleAdapter visible watermark', () => {
  it('correctly estimates credits and URLs for watermark/bg capabilities', async () => {
    const adapter = new OpenAICompatibleAdapter({
      name: 'test-openai',
      kind: 'openai-compatible',
      baseUrl: 'http://localhost/v1',
      authType: 'bearer',
      capability: 'remove_visible_watermark',
    });

    expect(adapter.estimateCredits({ prompt: 'test' })).toBe(6);

    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ data: [{ url: 'http://foo/mario.png' }] }),
      })
    );
    global.fetch = mockFetch as any;

    const result = await adapter.generate({
      prompt: 'Clean watermark',
      inputAssetUrls: ['http://foo/watermark.png'],
      parameters: { attestation_accepted: true },
    });

    expect(result.outputUrls).toEqual(['http://foo/mario.png']);
    expect(mockFetch).toHaveBeenCalled();
    const [calledUrl, calledInit] = mockFetch.mock.calls[0];
    expect(calledUrl).toBe('http://localhost/v1/images/watermark-remove');
    const body = JSON.parse(calledInit.body);
    expect(body.attestation_accepted).toBe(true);
    expect(body.input_image).toBe('http://foo/watermark.png');
  });

  it('forwards inputKind so the provider can branch image vs video output', async () => {
    const adapter = new OpenAICompatibleAdapter({
      name: 'test-openai',
      kind: 'openai-compatible',
      baseUrl: 'http://localhost/v1',
      authType: 'bearer',
      capability: 'remove_visible_watermark',
    });

    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ data: [{ url: 'http://foo/product.mp4' }] }),
      }),
    );
    global.fetch = mockFetch as any;

    await adapter.generate({
      prompt: 'Clean watermark from video',
      inputAssetUrls: ['http://foo/watermarked.mp4'],
      parameters: { attestation_accepted: true, inputKind: 'video' },
    });

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.inputKind).toBe('video');
  });

  it('correctly maps background removal capability', async () => {
    const adapter = new OpenAICompatibleAdapter({
      name: 'test-openai',
      kind: 'openai-compatible',
      baseUrl: 'http://localhost/v1',
      authType: 'bearer',
      capability: 'background_remove',
    });

    expect(adapter.estimateCredits({ prompt: 'test' })).toBe(5);

    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ data: [{ url: 'http://foo/transparent.png' }] }),
      })
    );
    global.fetch = mockFetch as any;

    const result = await adapter.generate({
      prompt: 'Remove bg',
      inputAssetUrls: ['http://foo/source.png'],
    });

    expect(result.outputUrls).toEqual(['http://foo/transparent.png']);
    expect(mockFetch).toHaveBeenCalled();
    const [calledUrl, calledInit] = mockFetch.mock.calls[0];
    expect(calledUrl).toBe('http://localhost/v1/images/background-remove');
    const body = JSON.parse(calledInit.body);
    expect(body.input_image).toBe('http://foo/source.png');
  });
});

describe('OpenAICompatibleAdapter text_to_audio', () => {
  it('forwards text_to_audio parameters to the provider', async () => {
    const adapter = new OpenAICompatibleAdapter({
      name: 'test-openai',
      kind: 'openai-compatible',
      baseUrl: 'http://localhost/v1',
      authType: 'bearer',
      capability: 'text_to_audio',
    });

    expect(adapter.estimateCredits({ prompt: 'test' })).toBe(12);

    const mockFetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ data: [{ url: 'http://foo/placeholder-audio.mp3' }] }),
      })
    );
    global.fetch = mockFetch as any;

    const result = await adapter.generate({
      prompt: 'Narrate the product story',
      parameters: { format: 'wav', voice: 'aria', language: 'en' },
    });

    expect(result.outputUrls).toEqual(['http://foo/placeholder-audio.mp3']);
    const [calledUrl, calledInit] = mockFetch.mock.calls[0];
    expect(calledUrl).toBe('http://localhost/v1/chat/completions');
    const body = JSON.parse(calledInit.body);
    expect(body.parameters).toEqual({ format: 'wav', voice: 'aria', language: 'en' });
  });
});
