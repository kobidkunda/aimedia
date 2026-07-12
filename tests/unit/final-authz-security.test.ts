import { describe, expect, it } from 'vitest';

import { createRedisAuthorizationCache } from '../../packages/auth/src/authorization-cache';
import {
  signQueueAuthorizationContext,
  verifyQueueAuthorizationContext,
} from '../../packages/auth/src/queue-authorization';

const secret = 'test-only-authorization-context-secret-32-bytes';

describe('final authorization security boundaries', () => {
  it('rejects fractional authorization cache TTLs', () => {
    const redis = {} as never;
    expect(() => createRedisAuthorizationCache(redis, 0.5)).toThrow(/positive integer/);
  });

  it('signs and verifies a canonical job-bound authorization context', () => {
    const signed = signQueueAuthorizationContext({
      actorId: 'user-1', workspaceId: 'workspace-1', resourceId: 'job-1',
      capability: 'project.write', issuedAt: 1_000, nonce: 'nonce-1', version: 1,
    }, secret);

    expect(verifyQueueAuthorizationContext(signed, {
      secret, jobId: 'job-1', capability: 'project.write', now: 1_500, maxAgeMs: 1_000,
    })).toMatchObject({ actorId: 'user-1', workspaceId: 'workspace-1' });
  });

  it.each([
    ['forged', { signature: '0'.repeat(64) }],
    ['wrong job', { context: { resourceId: 'job-2' } }],
    ['expired', { now: 10_000 }],
  ])('denies %s queue authorization before use', (_name, mutation) => {
    const signed = signQueueAuthorizationContext({
      actorId: 'user-1', workspaceId: null, resourceId: 'job-1',
      capability: 'project.write', issuedAt: 1_000, nonce: 'nonce-1', version: 1,
    }, secret);
    const changed = {
      ...signed,
      ...(mutation.signature ? { signature: mutation.signature } : {}),
      context: { ...signed.context, ...(mutation.context ?? {}) },
    };
    expect(() => verifyQueueAuthorizationContext(changed, {
      secret, jobId: 'job-1', capability: 'project.write', now: mutation.now ?? 1_500, maxAgeMs: 1_000,
    })).toThrow(/authorization context/i);
  });
});
