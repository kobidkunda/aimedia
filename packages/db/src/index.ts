import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export async function withAudit<T>(
  actorId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  metadata: unknown,
  fn: () => Promise<T>,
): Promise<T> {
  const result = await fn();

  await prisma.auditLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId,
      metadata: metadata as object,
    },
  });

  return result;
}

export default prisma;
