import { describe, expect, it } from 'vitest';
import { decryptSecret, encryptSecret, moderatePrompt, safeFilename } from '../../packages/security/src/index';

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
