import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const user = await p.user.findFirst({ where: { role: 'ADMIN' }, select: { id: true, email: true } });
console.log('admin', user);
const project = await p.project.findFirst({ where: { ownerId: user?.id, trashedAt: null }, select: { id: true, ownerId: true, workspaceId: true } });
console.log('project', project);
if (!project) {
  const created = await p.project.create({ data: { name: 'Product-Ad Probe', ownerId: user.id, workspaceId: null } });
  console.log('created', created);
}
await p.$disconnect();
