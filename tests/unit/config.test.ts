import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { EnvSchema } from '../../packages/config/src/index';

function parseEnvExample(path: string): NodeJS.ProcessEnv {
  const content = readFileSync(resolve(process.cwd(), path), 'utf8');
  const env: NodeJS.ProcessEnv = {};

  for (const line of content.split('\n')) {
    if (!line || line.startsWith('#')) {
      continue;
    }

    const index = line.indexOf('=');
    if (index === -1) {
      continue;
    }

    env[line.slice(0, index)] = line.slice(index + 1);
  }

  return env;
}

describe('environment examples', () => {
  it.each(['.env.example', '.env.test.example', '.env.staging.example', '.env.production.example'])(
    'validates %s with the shared schema',
    (file) => {
      const parsed = EnvSchema.safeParse(parseEnvExample(file));
      expect(parsed.success).toBe(true);
    },
  );
});
