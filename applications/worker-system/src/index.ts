import loadEnv from '@iss/config';
import { makeWorker, QueueName } from '@iss/queue';
import logger from '@iss/observability';

type SystemJobData = {
  task: string;
};

loadEnv();

makeWorker<SystemJobData>(QueueName.system, async (job) => {
  logger.info({ task: job.data.task }, 'system task received');
});

logger.info('system worker started');
