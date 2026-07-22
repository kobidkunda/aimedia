import { describe, expect, it } from 'vitest';

import { signedUploadUrl } from '@iss/storage';
import { loadEnv } from '@iss/config';

const env = loadEnv({
  APP_ENV: 'test',
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/iss',
  REDIS_URL: 'redis://localhost:6379',
  S3_ENDPOINT: 'http://minio.internal:9000',
  S3_PUBLIC_ENDPOINT: 'http://192.168.88.86:9000',
  S3_ACCESS_KEY: 'test-access-key',
  S3_SECRET_KEY: 'test-secret-key',
  S3_BUCKET_UPLOADS: 'iss-uploads',
  INTERNAL_API_TOKEN: '12345678',
  AUTHORIZATION_CONTEXT_SECRET: 'a'.repeat(32),
  ENCRYPTION_KEY_BASE64: 'a'.repeat(32),
});

describe('browser presigned storage URLs', () => {
  it('uses the browser-reachable endpoint instead of the internal object-store endpoint', async () => {
    const result = await signedUploadUrl('uploads', 'uploads/user-1/source.png', 'image/png', 900, env);

    expect(new URL(result.url).origin).toBe('http://192.168.88.86:9000');
    expect(result.url).not.toContain('minio.internal');
  });
});
