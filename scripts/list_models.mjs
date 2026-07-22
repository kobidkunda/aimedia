import { prisma } from '@iss/db';
const rows = await prisma.providerModel.findMany({ orderBy: [{ kind: 'asc' }, { name: 'asc' }] });
for (const r of rows) console.log(r.id, '|', r.kind, '|', r.name);
await prisma.$disconnect();
