import loadEnv from '@iss/config';
import { makeWorker, QueueName } from '@iss/queue';
import logger from '@iss/observability';

type MediaJobData = {
  jobId: string;
};

loadEnv();

makeWorker<MediaJobData>(QueueName.media, async (job) => {
  logger.info({ jobId: job.data.jobId }, 'media job received');
});

logger.info('media worker started');
