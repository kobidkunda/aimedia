import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Loads `.env.test` into `process.env` before any test module (and therefore
 * `@iss/db`) is imported. Keeps real-database tests pointed at the isolated
 * test database and S3/Redis test endpoints.
 */
const envTestPath = resolve(process.cwd(), '.env.test');

try {
  const raw = readFileSync(envTestPath, 'utf8');
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
} catch {
  // No `.env.test` present; rely on externally provided environment variables.
}
process.env.AUTHORIZATION_CONTEXT_SECRET ??= 'test-only-authorization-context-secret-32-bytes';
