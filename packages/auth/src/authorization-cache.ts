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

type RedisCommands = Pick<Redis, 'get' | 'set' | 'del' | 'eval'>;

const cacheKey = (roleName: string, version: number) =>
  `iss:authz:v1:role:${roleName}:${version}`;
const versionIndexKey = (roleName: string) => `iss:authz:v1:role:${roleName}:versions`;

export function createRedisAuthorizationCache(
  redis: RedisCommands,
  ttlSeconds = 30,
): AuthorizationCache {
  if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
    throw new RangeError('Authorization cache TTL must be a positive integer');
  }
  const effectiveTtlSeconds = Math.min(ttlSeconds, 30);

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
      await redis.set(key, JSON.stringify([...permissions]), 'EX', effectiveTtlSeconds);

      const indexKey = versionIndexKey(roleName);
      await redis.eval(
        "redis.call('SADD', KEYS[1], ARGV[1]); redis.call('EXPIRE', KEYS[1], ARGV[2]); return 1",
        1, indexKey, String(version), String(effectiveTtlSeconds),
      );
    },

    async invalidate(roleName) {
      const indexKey = versionIndexKey(roleName);
      await redis.eval(
        "local v=redis.call('SMEMBERS',KEYS[1]); for _,x in ipairs(v) do redis.call('DEL',ARGV[1]..x) end; redis.call('DEL',KEYS[1]); return #v",
        1, indexKey, `iss:authz:v1:role:${roleName}:`,
      );
    },
  };
}
