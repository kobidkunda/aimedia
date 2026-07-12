import { describe, expect, it, vi } from 'vitest';

import { createRedisAuthorizationCache } from '../../packages/auth/src/authorization-cache';
import {
  WorkspaceAuthorizationError,
  createWorkspaceAuthorizer,
  type AuthorizationStore,
  type MembershipGrant,
} from '../../packages/auth/src/workspace-authorization';

const grant: MembershipGrant = {
  roleName: 'editor',
  authorizationVersion: 2,
  revokedAt: null,
};

function createStore(overrides: Partial<AuthorizationStore> = {}): AuthorizationStore {
  return {
    findMembershipGrant: vi.fn().mockResolvedValue(grant),
    listRolePermissions: vi.fn().mockResolvedValue(['workspace.read', 'asset.write']),
    ...overrides,
  };
}

function createRedis() {
  return {
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue('OK'),
    del: vi.fn().mockResolvedValue(1),
    eval: vi.fn().mockResolvedValue(1),
  };
}

describe('workspace authorization', () => {
  it('allows a granted capability and caches validated permissions', async () => {
    const store = createStore();
    const redis = createRedis();
    const authorizer = createWorkspaceAuthorizer({ store, cache: createRedisAuthorizationCache(redis) });

    await expect(authorizer.hasCapability('user-1', 'workspace-1', 'asset.write')).resolves.toBe(true);
    expect(store.listRolePermissions).toHaveBeenCalledWith('editor');
    expect(redis.set).toHaveBeenCalledWith(
      'iss:authz:v1:role:editor:2',
      JSON.stringify(['workspace.read', 'asset.write']),
      'EX',
      30,
    );
  });

  it('caps custom cache TTLs at exactly 30 seconds', async () => {
    const redis = createRedis();
    const cache = createRedisAuthorizationCache(redis, 300);

    await cache.set('editor', 2, new Set(['workspace.read']));

    expect(redis.set).toHaveBeenCalledWith(
      'iss:authz:v1:role:editor:2',
      JSON.stringify(['workspace.read']),
      'EX',
      30,
    );
  });

  it.each([0, -1, Number.NaN])('rejects invalid cache TTL %s', (ttl) => {
    expect(() => createRedisAuthorizationCache(createRedis(), ttl)).toThrow(/positive/);
  });

  it('denies a missing grant with a sanitized 403 error', async () => {
    const authorizer = createWorkspaceAuthorizer({ store: createStore() });

    await expect(authorizer.requireCapability('user-1', 'workspace-1', 'billing.manage')).rejects.toMatchObject({
      status: 403,
      code: 'WORKSPACE_PERMISSION_DENIED',
    });
  });

  it('denies missing and revoked memberships without loading permissions', async () => {
    for (const membership of [null, { ...grant, revokedAt: new Date() }]) {
      const store = createStore({ findMembershipGrant: vi.fn().mockResolvedValue(membership) });
      const authorizer = createWorkspaceAuthorizer({ store });

      await expect(authorizer.hasCapability('user-1', 'workspace-1', 'workspace.read')).resolves.toBe(false);
      expect(store.listRolePermissions).not.toHaveBeenCalled();
    }
  });

  it('fails closed when the database contains an unknown capability', async () => {
    const store = createStore({
      listRolePermissions: vi.fn().mockResolvedValue(['workspace.read', 'root.everything']),
    });
    const authorizer = createWorkspaceAuthorizer({ store });

    await expect(authorizer.requireCapability('user-1', 'workspace-1', 'workspace.read')).rejects.toBeInstanceOf(
      WorkspaceAuthorizationError,
    );
  });

  it.each(['not json', JSON.stringify(['workspace.read', 'root.everything']), JSON.stringify({ permissions: [] })])(
    'treats corrupt cache value %s as a miss',
    async (cached) => {
      const store = createStore();
      const redis = createRedis();
      redis.get.mockResolvedValue(cached);
      const authorizer = createWorkspaceAuthorizer({ store, cache: createRedisAuthorizationCache(redis) });

      await expect(authorizer.hasCapability('user-1', 'workspace-1', 'asset.write')).resolves.toBe(true);
      expect(store.listRolePermissions).toHaveBeenCalledTimes(1);
    },
  );

  it('consults PostgreSQL when Redis reads and writes fail', async () => {
    const store = createStore();
    const redis = createRedis();
    redis.get.mockRejectedValue(new Error('redis credentials leaked'));
    redis.set.mockRejectedValue(new Error('redis unavailable'));
    const authorizer = createWorkspaceAuthorizer({ store, cache: createRedisAuthorizationCache(redis) });

    await expect(authorizer.hasCapability('user-1', 'workspace-1', 'asset.write')).resolves.toBe(true);
    expect(store.listRolePermissions).toHaveBeenCalledTimes(1);
  });

  it('falls back to PostgreSQL when a cache read never resolves', async () => {
    const store = createStore();
    const cache = {
      get: vi.fn().mockReturnValue(new Promise(() => undefined)),
      set: vi.fn().mockResolvedValue(undefined),
      invalidate: vi.fn().mockResolvedValue(undefined),
    };
    const authorizer = createWorkspaceAuthorizer({ store, cache, cacheTimeoutMs: 10 });

    await expect(authorizer.hasCapability('user-1', 'workspace-1', 'asset.write')).resolves.toBe(true);
    expect(store.listRolePermissions).toHaveBeenCalledTimes(1);
  });

  it('does not delay authorization when a cache write never resolves', async () => {
    const store = createStore();
    const cache = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockReturnValue(new Promise(() => undefined)),
      invalidate: vi.fn().mockResolvedValue(undefined),
    };
    const authorizer = createWorkspaceAuthorizer({ store, cache, cacheTimeoutMs: 10 });

    await expect(authorizer.hasCapability('user-1', 'workspace-1', 'asset.write')).resolves.toBe(true);
  });

  it('does not return cached permissions from a different authorization version', async () => {
    const store = createStore();
    store.listRolePermissions = vi.fn().mockRejectedValue(new Error('postgres unavailable'));
    const redis = createRedis();
    redis.get.mockImplementation(async (key: string) =>
      key.endsWith(':1') ? JSON.stringify(['billing.manage']) : null,
    );
    const authorizer = createWorkspaceAuthorizer({ store, cache: createRedisAuthorizationCache(redis) });

    await expect(authorizer.requireCapability('user-1', 'workspace-1', 'billing.manage')).rejects.toMatchObject({
      status: 403,
      code: 'WORKSPACE_PERMISSION_DENIED',
    });
    expect(redis.get).toHaveBeenCalledWith('iss:authz:v1:role:editor:2');
  });

  it('sanitizes PostgreSQL membership and permission failures as 403', async () => {
    const stores = [
      createStore({ findMembershipGrant: vi.fn().mockRejectedValue(new Error('postgres password')) }),
      createStore({ listRolePermissions: vi.fn().mockRejectedValue(new Error('postgres password')) }),
    ];

    for (const store of stores) {
      const authorizer = createWorkspaceAuthorizer({ store });
      await expect(authorizer.requireCapability('user-1', 'workspace-1', 'workspace.read')).rejects.toMatchObject({
        message: 'Workspace permission denied',
        status: 403,
        code: 'WORKSPACE_PERMISSION_DENIED',
      });
    }
  });

  it('invalidates role versions written by another cache adapter instance', async () => {
    const values = new Map<string, string>();
    const versions = new Set<string>();
    const redis = {
      get: vi.fn(async (key: string) => values.get(key) ?? null),
      set: vi.fn(async (key: string, value: string) => {
        values.set(key, value);
        return 'OK';
      }),
      del: vi.fn(async (...keys: string[]) => {
        keys.forEach((key) => values.delete(key));
        return keys.length;
      }),
      eval: vi.fn(async (script: string, _keys: number, key: string, arg: string) => {
        if (script.includes('SADD')) { versions.add(arg); return 1; }
        for (const version of versions) values.delete(`${arg}${version}`);
        values.delete(key);
        return versions.size;
      }),
    };
    await createRedisAuthorizationCache(redis).set('editor', 2, new Set(['workspace.read']));
    await createRedisAuthorizationCache(redis).invalidate('editor');

    expect(values.has('iss:authz:v1:role:editor:2')).toBe(false);
  });
});
