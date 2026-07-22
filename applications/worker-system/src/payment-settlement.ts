import prisma from '@iss/db';
import type { Prisma } from '@prisma/client';

export async function settlePaymentEvent(eventId: string) {
  const event = await prisma.paymentWebhookEvent.findUnique({ where: { id: eventId } });
  if (!event || event.status === 'SUCCEEDED') return { settled: false };
  const claimed = await prisma.paymentWebhookEvent.updateMany({
    where: { id: eventId, status: { in: ['PENDING', 'FAILED'] } },
    data: { status: 'PROCESSING', attempts: { increment: 1 }, lastError: null },
  });
  if (claimed.count !== 1) return { settled: false };
  try {
    const payload = event.payload as unknown as { data: { userId: string; workspaceId: string | null; gatewayPaymentId: string; invoiceId?: string; credits: number; amountMinor: number; currency: string } };
    const data = payload.data;
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const balanceScope = `${data.userId}:${data.workspaceId ?? 'personal'}`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${balanceScope}, 0))`;
      if (data.workspaceId) {
        const membership = await tx.workspaceMember.findFirst({ where: { workspaceId: data.workspaceId, userId: data.userId, revokedAt: null } });
        if (!membership) throw new Error('Payment workspace membership is no longer valid');
      }
      await tx.payment.create({ data: {
        userId: data.userId, workspaceId: data.workspaceId, gateway: event.gateway,
        gatewayPaymentId: data.gatewayPaymentId, amountMinor: data.amountMinor,
        currency: data.currency, status: 'SUCCEEDED', idempotencyKey: `${event.gateway}:${event.gatewayEventId}`,
      } });
      const latest = await tx.creditLedger.findFirst({ where: { userId: data.userId, workspaceId: data.workspaceId }, orderBy: { createdAt: 'desc' } });
      await tx.creditLedger.create({ data: {
        userId: data.userId, workspaceId: data.workspaceId, delta: data.credits,
        balanceAfter: (latest?.balanceAfter ?? 0) + data.credits, reason: 'PURCHASE',
        reference: `${event.gateway}:${event.gatewayEventId}`, metadata: { paymentWebhookEventId: event.id },
      } });
      if (data.invoiceId) {
        await tx.invoice.update({
          where: { id: data.invoiceId },
          data: { status: 'PAID', paidAt: new Date() },
        });
      }
      await tx.paymentWebhookEvent.update({ where: { id: event.id }, data: { status: 'SUCCEEDED', processedAt: new Date() } });
    });
    return { settled: true };
  } catch (error) {
    await prisma.paymentWebhookEvent.update({ where: { id: event.id }, data: {
      status: 'FAILED', lastError: error instanceof Error ? error.message.slice(0, 500) : 'settlement failed',
    } });
    throw error;
  }
}
