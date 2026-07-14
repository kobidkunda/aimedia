import { loadEnv } from './packages/config/dist/index.js';
import prisma from './packages/db/dist/index.js';
loadEnv(process.env);
const [jobs, providers, models] = await Promise.all([
  prisma.job.count(),
  prisma.provider.count(),
  prisma.providerModel.count(),
]);
console.log('jobs', jobs, 'providers', providers, 'providerModels', models);
const statuses = await prisma.job.groupBy({ by: ['status'], _count: true });
console.log('jobStatuses', JSON.stringify(statuses));
const caps = await prisma.providerModel.groupBy({ by: ['capability'], _count: true });
console.log('capabilities', JSON.stringify(caps));
await prisma.$disconnect();
