import prisma from './packages/db/dist/index.js';

const groups = await prisma.job.groupBy({ by: ['status'], _count: true });
console.log('STATUS GROUPS:', JSON.stringify(groups, null, 2));
const recent = await prisma.job.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, status: true, error: true, type: true, createdAt: true, startedAt: true, finishedAt: true, attempts: true }});
console.log('RECENT JOBS:', JSON.stringify(recent, null, 2));
const outbox = await prisma.queueOutbox.findMany({ take: 10, orderBy: { createdAt: 'desc'}, select: { id: true, jobId: true, status: true, queueName: true, attempts: true, lastError: true, createdAt: true }});
console.log('OUTBOX:', JSON.stringify(outbox, null, 2));
await prisma.$disconnect();
