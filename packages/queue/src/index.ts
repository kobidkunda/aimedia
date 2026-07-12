import { Queue, Worker, type JobsOptions, type Processor, type WorkerOptions } from 'bullmq';

export enum QueueName {
  generation = 'generation',
  media = 'media',
  system = 'system',
}

export function getRedisConnection() {
  const url = new URL(process.env.REDIS_URL ?? 'redis://localhost:6379');

  return {
    host: url.hostname,
    port: Number(url.port || 6379),
    username: url.username || undefined,
    password: url.password || undefined,
  };
}

export function getQueue<T = unknown>(name: QueueName) {
  return new Queue<T, unknown, string>(name, { connection: getRedisConnection() });
}

export async function addJob<T = unknown>(
  name: QueueName,
  jobName: string,
  data: T,
  opts?: JobsOptions,
) {
  return getQueue<T>(name).add(jobName as never, data as never, opts);
}

export function makeWorker<T = unknown>(
  name: QueueName,
  processor: Processor<T, void, string>,
  concurrency = 1,
  options?: WorkerOptions,
): Worker<T, void, string> {
  return new Worker<T, void, string>(name, processor, {
    connection: getRedisConnection(),
    concurrency,
    ...options,
  });
}

export { addJob as enqueue };
export default addJob;
