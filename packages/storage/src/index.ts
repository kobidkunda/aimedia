import { createHash } from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { loadEnv } from '@iss/config';

let client: S3Client | null = null;
function s3() {
  if (!client) {
    const env = loadEnv();
    client = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      credentials: { accessKeyId: env.S3_ACCESS_KEY, secretAccessKey: env.S3_SECRET_KEY },
      forcePathStyle: env.S3_FORCE_PATH_STYLE,
    });
  }
  return client;
}

export function sha256(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

export async function putObject(key: string, body: Buffer | Uint8Array | string, contentType: string) {
  const env = loadEnv();
  await s3().send(new PutObjectCommand({ Bucket: env.S3_BUCKET, Key: key, Body: body, ContentType: contentType }));
  return { bucket: env.S3_BUCKET, key };
}

export async function getObject(key: string) {
  const env = loadEnv();
  return s3().send(new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }));
}
