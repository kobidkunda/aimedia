import { Queue, Worker, type JobsOptions, type Processor, type WorkerOptions } from 'bullmq';

export enum QueueName {
  generation = 'generation',
  media = 'media',
  watermarkImage = 'watermark-image',
  watermarkVideo = 'watermark-video',
  system = 'system',
}

export type UserAuthorizationContext = Readonly<{
  context: Readonly<{
    actorId: string;
    workspaceId: string | null;
    resourceId: string;
    capability: 'project.write';
    issuedAt: number;
    nonce: string;
    version: 1;
  }>;
  signature: string;
}>;

export type GenerationJobData = Readonly<{
  jobId: string;
  authorization: UserAuthorizationContext;
  idempotencyKey?: string;
}>;

export type MediaJobData = Readonly<{
  jobId: string;
  authorization: UserAuthorizationContext;
  idempotencyKey?: string;
}>;

export type SystemJobData = {
  task:
    | 'cleanup'
    | 'invoice'
    | 'recovery'
    | 'recurring-credits'
    | 'subscription-renew'
    | 'notify'
    | 'storage-reconcile'
    | 'payment-settlement';
  referenceId?: string;
};

export type JobDataMap = {
  [QueueName.generation]: GenerationJobData;
  [QueueName.media]: MediaJobData;
  [QueueName.watermarkImage]: MediaJobData;
  [QueueName.watermarkVideo]: MediaJobData;
  [QueueName.system]: SystemJobData;
};

export function getRedisConnection() {
  const url = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');

  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    username: url.username || undefined,
    password: url.password || undefined,
  };
}

export function getQueue<T = unknown>(name: QueueName | keyof JobDataMap) {
  return new Queue<T, unknown, string>(name, { connection: getRedisConnection() });
}

/**
 * Enqueues a job with a stable deduplication key so retries and webhook
 * replays never create duplicate work.
 */
export async function addJob<K extends keyof JobDataMap>(
  name: K,
  jobName: string,
  data: JobDataMap[K],
  opts?: JobsOptions,
) {
  return getQueue<JobDataMap[K]>(name).add(jobName as never, data as never, {
    removeOnComplete: { age: 60 * 60 * 24 * 7, count: 1000 },
    removeOnFail: { age: 60 * 60 * 24 * 14 },
    ...opts,
  });
}

export function makeWorker<K extends keyof JobDataMap>(
  name: K,
  processor: Processor<JobDataMap[K], void, string>,
  concurrency = 1,
  options?: WorkerOptions,
): Worker<JobDataMap[K], void, string> {
  return new Worker<JobDataMap[K], void, string>(name, processor as Processor<JobDataMap[K], void, string>, {
    connection: getRedisConnection(),
    concurrency,
    ...options,
  });
}

export { addJob as enqueue };
export default addJob;
