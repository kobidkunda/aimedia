import loadEnv from '@iss/config';
import prisma from '@iss/db';
import { makeWorker, QueueName } from '@iss/queue';
import { reserveSpend, refundSpend } from '@iss/billing';
import logger from '@iss/observability';
import { getProvider, type GenerateInput } from '@iss/providers';

type GenerationJobData = {
  jobId: string;
};

loadEnv();

makeWorker<GenerationJobData>(QueueName.generation, async (job) => {
  const record = await prisma.job.findUnique({
    where: { id: job.data.jobId },
    include: { project: true },
  });

  if (!record) {
    throw new Error(`job ${job.data.jobId} not found`);
  }

  await prisma.job.update({
    where: { id: record.id },
    data: { status: 'RUNNING', startedAt: new Date(), attempts: { increment: 1 } },
  });

  const costCredits = record.costCredits || 1;

  try {
    await reserveSpend(record.project.ownerId, costCredits, record.id);

    const provider = getProvider('mock');
    const output = await provider.generate(record.input as unknown as GenerateInput);

    await prisma.job.update({
      where: { id: record.id },
      data: {
        status: 'SUCCEEDED',
        output: output as object,
        finishedAt: new Date(),
      },
    });
  } catch (error) {
    await refundSpend(record.project.ownerId, costCredits, record.id).catch((refundError) => {
      logger.error({ err: refundError, jobId: record.id }, 'credit refund failed');
    });

    await prisma.job.update({
      where: { id: record.id },
      data: {
        status: 'FAILED',
        error: error instanceof Error ? error.message : 'generation failed',
        finishedAt: new Date(),
      },
    });

    throw error;
  }
});

logger.info('generation worker started');
