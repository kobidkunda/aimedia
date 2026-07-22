import { afterEach, describe, expect, it, vi } from 'vitest';

import { sha256Hex } from '../src/browser/checksum.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('browser SHA-256 checksums', () => {
  it('hashes output bytes when Web Crypto is unavailable', async () => {
    vi.stubGlobal('crypto', undefined);

    await expect(sha256Hex(new TextEncoder().encode('abc'))).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('hashes output bytes when crypto is exposed without subtle.digest', async () => {
    vi.stubGlobal('crypto', { subtle: {} });

    await expect(sha256Hex(new TextEncoder().encode('abc'))).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('uses Web Crypto when the browser exposes subtle.digest', async () => {
    const digest = vi.fn().mockResolvedValue(new Uint8Array(32).fill(0xab).buffer);
    vi.stubGlobal('crypto', { subtle: { digest } });

    await expect(sha256Hex(new Uint8Array([1, 2, 3]))).resolves.toBe('ab'.repeat(32));
    expect(digest).toHaveBeenCalledWith('SHA-256', expect.any(ArrayBuffer));
  });
});
