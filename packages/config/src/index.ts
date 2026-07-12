import { z } from 'zod';

export const AppEnvironment = z.enum(['local', 'test', 'staging', 'production']);

export const EnvSchema = z.object({
  APP_ENV: AppEnvironment.default('local'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  LOG_LEVEL: z.string().default('info'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  S3_REGION: z.string().default('us-east-1'),
  S3_ENDPOINT: z.string().url().default('http://localhost:9000'),
  S3_ACCESS_KEY: z.string().default('minioadmin'),
  S3_SECRET_KEY: z.string().default('minioadmin'),
  S3_BUCKET: z.string().default('iss'),
  S3_BUCKET_ASSETS: z.string().default('iss-assets'),
  S3_BUCKET_UPLOADS: z.string().default('iss-uploads'),
  S3_BUCKET_GENERATED: z.string().default('iss-generated'),
  S3_BUCKET_THUMBNAILS: z.string().default('iss-thumbnails'),
  S3_BUCKET_INVOICES: z.string().default('iss-invoices'),
  S3_BUCKET_TEMP: z.string().default('iss-temp'),
  S3_BUCKET_EXPORTS: z.string().default('iss-exports'),
  S3_FORCE_PATH_STYLE: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .default('true'),
  APP_BASE_URL: z.string().url().default('http://localhost:3000'),
  INTERNAL_API_TOKEN: z.string().min(8),
  ENCRYPTION_KEY_BASE64: z.string().min(32),
  JOB_CONCURRENCY_GENERATION: z.coerce.number().int().positive().default(2),
  JOB_CONCURRENCY_MEDIA: z.coerce.number().int().positive().default(2),
  JOB_CONCURRENCY_SYSTEM: z.coerce.number().int().positive().default(1),
  CREDIT_GRACE_LIMIT: z.coerce.number().int().min(0).default(0),
  FREE_TOOL_DAILY_LIMIT: z.coerce.number().int().min(0).default(20),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  return EnvSchema.parse(source);
}

export default loadEnv;
