import { describe, expect, it } from 'vitest';
import { decryptSecret, encryptSecret, isUrlSafe, moderatePrompt, safeFilename } from '../../packages/security/src/index';

describe('security helpers', () => {
  it('encrypts and decrypts secrets', () => {
    const key = Buffer.alloc(32, 1).toString('base64');
    const encrypted = encryptSecret('secret-value', key);
    expect(encrypted).not.toContain('secret-value');
    expect(decryptSecret(encrypted, key)).toBe('secret-value');
  });
  it('moderates prohibited prompts', () => {
    expect(moderatePrompt('password steal tool').allowed).toBe(false);
  });
  it('sanitizes filenames', () => {
    expect(safeFilename('../bad name.mov')).toBe('.._bad_name.mov');
  });
});

describe('SSRF-safe URL validation', () => {
  it('accepts public https origins', () => {
    expect(isUrlSafe('https://api.example.com/v1').safe).toBe(true);
  });

  it('rejects non-http(s) schemes', () => {
    expect(isUrlSafe('file:///etc/passwd').safe).toBe(false);
    expect(isUrlSafe('gopher://internal').safe).toBe(false);
  });

  it('rejects embedded credentials', () => {
    expect(isUrlSafe('https://user:secret@api.example.com').safe).toBe(false);
  });

  it('rejects loopback, link-local, and private ranges', () => {
    expect(isUrlSafe('http://127.0.0.1:4000/v1').safe).toBe(false);
    expect(isUrlSafe('http://localhost:4000').safe).toBe(false);
    expect(isUrlSafe('http://169.254.169.254/latest/meta-data').safe).toBe(false);
    expect(isUrlSafe('http://10.0.0.5/').safe).toBe(false);
    expect(isUrlSafe('http://192.168.1.1/').safe).toBe(false);
    expect(isUrlSafe('http://172.16.0.1/').safe).toBe(false);
  });

  it('permits explicitly allowed hosts', () => {
    expect(isUrlSafe('http://mock-openai:4000/v1', { allowedHosts: ['mock-openai'] }).safe).toBe(true);
  });

  it('permits private targets only when explicitly allowed', () => {
    expect(isUrlSafe('http://127.0.0.1:4000', { permitPrivate: true }).safe).toBe(true);
    expect(isUrlSafe('http://127.0.0.1:4000', { permitPrivate: false }).safe).toBe(false);
  });
});
