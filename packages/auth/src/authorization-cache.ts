import type { Redis } from 'ioredis';

import { workspaceCapabilitySet, type WorkspaceCapability } from './permissions.js';

export interface AuthorizationCache {
  get(roleName: string, version: number): Promise<ReadonlySet<WorkspaceCapability> | null>;
  set(
    roleName: string,
    version: number,
    permissions: ReadonlySet<WorkspaceCapability>,
  ): Promise<void>;
  invalidate(roleName: string): Promise<void>;
}

type RedisCommands = Pick<Redis, 'get' | 'set' | 'del'>;

const cacheKey = (roleName: string, version: number) =>
  `iss:authz:v1:role:${roleName}:${version}`;

export function createRedisAuthorizationCache(
  redis: RedisCommands,
  ttlSeconds = 30,
): AuthorizationCache {
  const keysByRole = new Map<string, Set<string>>();

  return {
    async get(roleName, version) {
      const value = await redis.get(cacheKey(roleName, version));
      if (value === null) return null;

      try {
        const parsed: unknown = JSON.parse(value);
        if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string' && workspaceCapabilitySet.has(item))) {
          return null;
        }
        return new Set(parsed as WorkspaceCapability[]);
      } catch {
        return null;
      }
    },

    async set(roleName, version, permissions) {
      const key = cacheKey(roleName, version);
      await redis.set(key, JSON.stringify([...permissions]), 'EX', ttlSeconds);
      const keys = keysByRole.get(roleName) ?? new Set<string>();
      keys.add(key);
      keysByRole.set(roleName, keys);
    },

    async invalidate(roleName) {
      const keys = [...(keysByRole.get(roleName) ?? [])];
      if (keys.length === 0) return;
      await redis.del(...keys);
      keysByRole.delete(roleName);
    },
  };
}
