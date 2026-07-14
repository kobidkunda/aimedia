import { Queue, getConnection } from './node_modules/bullmq/dist/esm/index.js';
import { QueueName, getRedisConnection } from './packages/queue/dist/index.js';
console.log('QueueName', QueueName);
const conn = getRedisConnection();
for (const name of Object.values(QueueName)) {
  try {
    const q = new Queue(name, { connection: conn });
    const counts = await q.getJobCounts();
    console.log(name, 'counts', JSON.stringify(counts));
    const workers = await q.getWorkers();
    console.log(name, 'workers', workers.length);
    await q.close();
  } catch (e) {
    console.log(name, 'ERR', e.message);
  }
}
process.exit(0);
