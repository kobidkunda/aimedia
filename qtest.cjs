const { Queue } = require('bullmq');
const { QueueName, getRedisConnection } = require('./packages/queue/dist/index.js');
(async () => {
  const conn = getRedisConnection();
  for (const name of Object.values(QueueName)) {
    try {
      const q = new Queue(name, { connection: conn });
      const counts = await q.getJobCounts();
      let workers = [];
      try { workers = await q.getWorkers(); } catch (e) { workers = 'getWorkers ERR: ' + e.message; }
      console.log(name, 'counts', JSON.stringify(counts), 'workers', Array.isArray(workers)?workers.length:workers);
      await q.close();
    } catch (e) { console.log(name, 'ERR', e.message); }
  }
  process.exit(0);
})();
