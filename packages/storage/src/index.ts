import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  CopyObjectCommand,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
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

const clients = new Map<string, S3Client>();

function endpointClient(endpoint: string, env: Env): S3Client {
  const key = [endpoint, env.S3_REGION, env.S3_ACCESS_KEY, env.S3_FORCE_PATH_STYLE].join('|');
  let client = clients.get(key);
  if (!client) {
    client = new S3Client({
      region: env.S3_REGION,
      endpoint,
      credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
      forcePathStyle: env.S3_FORCE_PATH_STYLE,
    });
    clients.set(key, client);
  }
  return client;
}

function s3(env: Env = loadEnv()): S3Client {
  return endpointClient(env.S3_ENDPOINT, env);
}

function publicS3(env: Env): S3Client {
  return endpointClient(env.S3_PUBLIC_ENDPOINT, env);
}

/** Resolves a logical bucket role to the configured physical bucket name. */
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

/**
 * Resolves the durable object bucket from an Asset storage key. Uploads and
 * generated assets both live below `projects/`, so the asset role segment is
 * authoritative rather than the shared project prefix.
 */
export function bucketForAssetStorageKey(storageKey: string): BucketName {
  if (storageKey.includes('/exports/')) return 'exports';
  if (storageKey.includes('/generated/')) return 'generated';
  return 'assets';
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
    publicS3(env),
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
    publicS3(env),
    new GetObjectCommand({ Bucket: bucketFor(bucket, env), Key: key }),
    { expiresIn: expiresSeconds },
  );
  return { url, bucket: bucketFor(bucket, env), key, expiresSeconds };
}

export function storageKey(prefix: string, id: string, ext = ''): string {
  const safeExt = ext ? (ext.startsWith('.') ? ext : `.${ext}`) : '';
  return `${prefix}/${id}${safeExt}`;
}

export type ObjectHead = {
  key: string;
  bucket: string;
  size: number | null;
  contentType: string | null;
  checksumSha256: string | null;
  exists: boolean;
};

export async function headObject(bucket: BucketName, key: string, env: Env = loadEnv()): Promise<ObjectHead> {
  const bucketName = bucketFor(bucket, env);
  try {
    const res = await s3(env).send(new HeadObjectCommand({ Bucket: bucketName, Key: key }));
    return {
      key,
      bucket: bucketName,
      size: res.ContentLength ?? null,
      contentType: res.ContentType ?? null,
      checksumSha256: res.ChecksumSHA256 ?? null,
      exists: true,
    };
  } catch {
    return { key, bucket: bucketName, size: null, contentType: null, checksumSha256: null, exists: false };
  }
}

export async function copyObject(
  sourceBucket: BucketName,
  sourceKey: string,
  destBucket: BucketName,
  destKey: string,
  env: Env = loadEnv(),
): Promise<{ bucket: string; key: string }> {
  const src = `${bucketFor(sourceBucket, env)}/${sourceKey}`;
  const destBucketName = bucketFor(destBucket, env);
  await s3(env).send(new CopyObjectCommand({ Bucket: destBucketName, Key: destKey, CopySource: src }));
  return { bucket: destBucketName, key: destKey };
}

/**
 * Streaming multipart upload for large media. Uses the AWS SDK multipart
 * upload manager so partial failures are retried per-part instead of restarting
 * the whole file. Returns the computed sha256 of the streamed body for
 * downstream verification.
 */
export async function uploadStream(
  bucket: BucketName,
  key: string,
  body: Readable | Buffer | Uint8Array | string,
  contentType: string,
  options: { partSizeMb?: number; expectedBytes?: number; expectedChecksumSha256?: string } = {},
  env: Env = loadEnv(),
): Promise<{ bucket: string; key: string; bytes: number; checksumSha256: string }> {
  const hash = createHash('sha256');
  let totalBytes = 0;

  const input: Readable = Buffer.isBuffer(body) || typeof body === 'string' || body instanceof Uint8Array
    ? Readable.from(Buffer.isBuffer(body) || body instanceof Uint8Array ? body : Buffer.from(body))
    : (body as Readable);

  const tee = new Readable({
    async read() {
      const chunk = input.read();
      if (chunk === null) {
        this.push(null);
        return;
      }
      hash.update(chunk as Buffer);
      totalBytes += (chunk as Buffer).length;
      this.push(chunk);
    },
  });

  const upload = new Upload({
    client: s3(env),
    params: {
      Bucket: bucketFor(bucket, env),
      Key: key,
      Body: tee,
      ContentType: contentType,
    },
    partSize: (options.partSizeMb ?? 8) * 1024 * 1024,
    leavePartsOnError: false,
  });

  await upload.done();

  const checksum = hash.digest('hex');
  if (options.expectedBytes != null && totalBytes !== options.expectedBytes) {
    throw Object.assign(new Error(`uploaded size ${totalBytes} does not match expected ${options.expectedBytes}`), {
      code: 'size_mismatch',
    });
  }
  if (options.expectedChecksumSha256 && checksum !== options.expectedChecksumSha256) {
    throw Object.assign(new Error('uploaded checksum does not match expected checksum'), { code: 'checksum_mismatch' });
  }

  return { bucket: bucketFor(bucket, env), key, bytes: totalBytes, checksumSha256: checksum };
}

/**
 * Verifies content-type and object size before acknowledging an upload as
 * finalized. Throws on mismatch so callers fail closed on malformed media.
 */
export async function verifyObject(
  bucket: BucketName,
  key: string,
  expected: { contentType?: string; maxBytes?: number; minBytes?: number },
  env: Env = loadEnv(),
): Promise<ObjectHead> {
  const head = await headObject(bucket, key, env);
  if (!head.exists) throw Object.assign(new Error('object not found'), { code: 'not_found' });
  if (expected.contentType && head.contentType && !head.contentType.startsWith(expected.contentType)) {
    throw Object.assign(new Error(`content-type ${head.contentType} does not match ${expected.contentType}`), {
      code: 'content_type_mismatch',
    });
  }
  if (expected.maxBytes != null && (head.size ?? 0) > expected.maxBytes) {
    throw Object.assign(new Error('object exceeds maximum size'), { code: 'too_large' });
  }
  if (expected.minBytes != null && (head.size ?? 0) < expected.minBytes) {
    throw Object.assign(new Error('object below minimum size'), { code: 'too_small' });
  }
  return head;
}

/**
 * Atomic temporary-to-final promotion: copies the verified temp object to its
 * final key and deletes the temp object in a best-effort cleanup. The final key
 * is the durable, immutable asset key; the temp key is never referenced again.
 */
export async function promoteObject(
  tempBucket: BucketName,
  tempKey: string,
  finalBucket: BucketName,
  finalKey: string,
  env: Env = loadEnv(),
): Promise<{ bucket: string; key: string }> {
  const promoted = await copyObject(tempBucket, tempKey, finalBucket, finalKey, env);
  await deleteObject(tempBucket, tempKey, env).catch(() => undefined);
  return promoted;
}

export { initUploadSession, completeUploadSession } from './upload-pipeline.js';
