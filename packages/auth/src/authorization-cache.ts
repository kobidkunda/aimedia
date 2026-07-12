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
const versionIndexKey = (roleName: string) => `iss:authz:v1:role:${roleName}:versions`;

export function createRedisAuthorizationCache(
  redis: RedisCommands,
  ttlSeconds = 30,
): AuthorizationCache {
  if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) {
    throw new RangeError('Authorization cache TTL must be a positive number');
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
      const storedVersions = await redis.get(indexKey);
      let versions: number[] = [];
      if (storedVersions !== null) {
        try {
          const parsed: unknown = JSON.parse(storedVersions);
          if (Array.isArray(parsed) && parsed.every(Number.isInteger)) versions = parsed;
        } catch {
          // Replace a malformed version index with the current version.
        }
      }
      if (!versions.includes(version)) versions.push(version);
      await redis.set(indexKey, JSON.stringify(versions), 'EX', effectiveTtlSeconds);
    },

    async invalidate(roleName) {
      const indexKey = versionIndexKey(roleName);
      const storedVersions = await redis.get(indexKey);
      if (storedVersions === null) return;

      let versions: number[] = [];
      try {
        const parsed: unknown = JSON.parse(storedVersions);
        if (Array.isArray(parsed) && parsed.every(Number.isInteger)) versions = parsed;
      } catch {
        // Deleting the malformed index is still safe and process-independent.
      }
      await redis.del(...versions.map((version) => cacheKey(roleName, version)), indexKey);
    },
  };
}
