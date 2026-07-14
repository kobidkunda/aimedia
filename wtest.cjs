const { Queue } = require('bullmq');
const { QueueName, getRedisConnection } = require('./packages/queue/dist/index.js');
(async () => {
  const conn = getRedisConnection();
  const q = new Queue(QueueName.generation, { connection: conn });
  const workers = await q.getWorkers();
  console.log('workers count', workers.length);
  console.log('sample', JSON.stringify(workers.slice(0,2), null, 2));
  await q.close();
  process.exit(0);
})();
