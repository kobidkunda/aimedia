import { createHash } from 'node:crypto';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { loadEnv, type Env } from '@iss/config';

export type BucketName =
  | 'assets'
  | 'uploads'
  | 'generated'
  | 'thumbnails'
  | 'invoices'
  | 'temp'
  | 'exports';

let client: S3Client | null = null;

function s3(env: Env = loadEnv()): S3Client {
  if (!client) {
    client = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
      forcePathStyle: env.S3_FORCE_PATH_STYLE,
    });
  }
  return client;
}

export function bucketFor(name: BucketName, env: Env = loadEnv()): string {
  switch (name) {
    case 'assets':
      return env.S3_BUCKET_ASSETS;
    case 'uploads':
      return env.S3_BUCKET_UPLOADS;
    case 'generated':
      return env.S3_BUCKET_GENERATED;
    case 'thumbnails':
      return env.S3_BUCKET_THUMBNAILS;
    case 'invoices':
      return env.S3_BUCKET_INVOICES;
    case 'temp':
      return env.S3_BUCKET_TEMP;
    case 'exports':
      return env.S3_BUCKET_EXPORTS;
  }
}

export function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

export async function putObject(
  bucket: BucketName,
  key: string,
  body: Buffer | Uint8Array | string,
  contentType: string,
  env: Env = loadEnv(),
) {
  await s3(env).send(
    new PutObjectCommand({
      Bucket: bucketFor(bucket, env),
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return { bucket: bucketFor(bucket, env), key };
}

export async function getObject(bucket: BucketName, key: string, env: Env = loadEnv()) {
  return s3(env).send(new GetObjectCommand({ Bucket: bucketFor(bucket, env), Key: key }));
}

export async function deleteObject(bucket: BucketName, key: string, env: Env = loadEnv()) {
  await s3(env).send(new DeleteObjectCommand({ Bucket: bucketFor(bucket, env), Key: key }));
}

export async function objectExists(bucket: BucketName, key: string, env: Env = loadEnv()): Promise<boolean> {
  try {
    await s3(env).send(new HeadObjectCommand({ Bucket: bucketFor(bucket, env), Key: key }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Verifies that the configured object-store endpoint is reachable and that
 * the application can access the selected bucket. Unlike objectExists this
 * surfaces permission and transport failures instead of converting them to
 * `false`, which makes it suitable for health probes.
 */
export async function checkStorageAccess(bucket: BucketName = 'uploads', env: Env = loadEnv()): Promise<void> {
  await s3(env).send(new HeadBucketCommand({ Bucket: bucketFor(bucket, env) }));
}

/**
 * Returns a time-limited presigned PUT URL so the browser can upload directly
 * to object storage without proxying the bytes through the web server.
 */
export async function signedUploadUrl(
  bucket: BucketName,
  key: string,
  contentType: string,
  expiresSeconds = 900,
  env: Env = loadEnv(),
) {
  const url = await getSignedUrl(
    s3(env),
    new PutObjectCommand({
      Bucket: bucketFor(bucket, env),
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: expiresSeconds },
  );
  return { url, bucket: bucketFor(bucket, env), key, expiresSeconds };
}

export async function signedDownloadUrl(
  bucket: BucketName,
  key: string,
  expiresSeconds = 3600,
  env: Env = loadEnv(),
) {
  const url = await getSignedUrl(
    s3(env),
    new GetObjectCommand({ Bucket: bucketFor(bucket, env), Key: key }),
    { expiresIn: expiresSeconds },
  );
  return { url, bucket: bucketFor(bucket, env), key, expiresSeconds };
}

export function storageKey(prefix: string, id: string, ext = ''): string {
  const safeExt = ext ? (ext.startsWith('.') ? ext : `.${ext}`) : '';
  return `${prefix}/${id}${safeExt}`;
}

export { initUploadSession, completeUploadSession } from './upload-pipeline.js';
