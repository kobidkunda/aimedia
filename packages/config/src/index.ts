import { z } from 'zod';

export const AppEnvironment = z.enum(['local', 'test', 'staging', 'production']);

export const PaymentGateway = z.enum(['razorpay', 'stripe', 'none']).default('none');

export const EnvSchema = z.object({
  APP_ENV: AppEnvironment.default('local'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  LOG_LEVEL: z.string().default('info'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  S3_REGION: z.string().default('us-east-1'),
  /**
   * Endpoint used by application processes to read and write object storage.
   * It may be a private service address when the app runs in containers.
   */
  S3_ENDPOINT: z.string().url().default('http://localhost:9000'),
  /**
   * Endpoint embedded in presigned URLs returned to a browser. This must be
   * reachable from the browser, which is often different from S3_ENDPOINT.
   */
  S3_PUBLIC_ENDPOINT: z.string().url().default('http://localhost:9000'),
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
  AUTHORIZATION_CONTEXT_SECRET: z.string().min(32),
  ENCRYPTION_KEY_BASE64: z.string().min(32),
  JOB_CONCURRENCY_GENERATION: z.coerce.number().int().positive().default(2),
  JOB_CONCURRENCY_MEDIA: z.coerce.number().int().positive().default(2),
  WATERMARK_IMAGE_CONCURRENCY: z.coerce.number().int().positive().default(4),
  WATERMARK_VIDEO_CONCURRENCY: z.coerce.number().int().positive().default(1),
  WATERMARK_VIDEO_TIMEOUT_MS: z.coerce.number().int().positive().default(900_000),
  WATERMARK_MAX_VIDEO_SECONDS: z.coerce.number().int().positive().default(60),
  WATERMARK_MAX_VIDEO_BYTES: z.coerce.number().int().positive().default(104_857_600),
  WATERMARK_MAX_IMAGE_BYTES: z.coerce.number().int().positive().default(26_214_400),
  JOB_CONCURRENCY_SYSTEM: z.coerce.number().int().positive().default(1),
  CREDIT_GRACE_LIMIT: z.coerce.number().int().min(0).default(0),
  FREE_TOOL_DAILY_LIMIT: z.coerce.number().int().min(0).default(20),
  PAYMENT_GATEWAY: PaymentGateway.default('none'),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  STRIPE_PUBLISHABLE_KEY: z.string().optional(),
  COMPANY_NAME: z.string().default('ISS Media Pvt Ltd'),
  COMPANY_ADDRESS: z.string().default(''),
  COMPANY_GSTIN: z.string().default(''),
  COMPANY_EMAIL: z.string().default('billing@iss.media'),
  INVOICE_FINANCIAL_YEAR: z.string().default('2026-27'),
  CURRENCY_DEFAULT: z.string().default('INR'),
  DEFAULT_COUNTRY: z.string().default('IN'),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(2_147_483_648),
  ALLOWED_UPLOAD_MIME: z
    .string()
    .default('image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,audio/mpeg,audio/wav,application/pdf')
    .transform((value) => value.split(',').map((item) => item.trim()).filter(Boolean)),
  BETTER_AUTH_SECRET: z.string().optional(),
  BETTER_AUTH_URL: z.string().url().optional(),
  TRUSTED_ORIGINS: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  CUSTOMER_EMAIL: z.string().email().optional(),
  CUSTOMER_PASSWORD: z.string().min(8).optional(),
  SESSION_SECURE_COOKIES: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .default('false'),
  CORS_ALLOWED_ORIGINS: z.string().default('*').transform((value) => value.split(',').map((o) => o.trim())),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  return EnvSchema.parse(source);
}

export default loadEnv;
