import { NextResponse } from 'next/server';
import { randomBytes, createHash } from 'node:crypto';
import prisma from '@iss/db';
import { enqueue, QueueName } from '@iss/queue';
import { apiError, resolveApiUser } from '../../../../lib/api-auth';

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

function posInt(v: unknown): number | undefined {
  return Number.isInteger(v) && Number(v) > 0 ? Number(v) : undefined;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const workspaceId = str(body.workspaceId);
    const amountMinor = posInt(body.amountMinor);
    const credits = posInt(body.credits);
    const currency = str(body.currency)?.toUpperCase() ?? 'USD';

    if (!amountMinor || !credits) {
      return NextResponse.json({ error: 'amountMinor and credits are required.' }, { status: 400 });
    }

    // Direct personal or workspace project checks if needed.
    if (workspaceId) {
      const membership = await prisma.workspaceMember.findFirst({
        where: { workspaceId, userId: user.id, revokedAt: null },
      });
      if (!membership) return NextResponse.json({ error: 'Not a member of this workspace.' }, { status: 403 });
    }

    // P1-183/184: Create a synthetic local-gateway event so it processes through the production settlement queue.
    // When a real payment provider is configured (Stripe / etc.), the worker emits these ids from the gateway.
    const gatewayEventId = `local_evt_${randomBytes(12).toString('hex')}`;
    const gatewayPaymentId = `local_pay_${randomBytes(12).toString('hex')}`;

    // Create the pending invoice and the durable settlement event together. The
    // system worker is the only component allowed to mark this invoice paid.
    const year = new Date().getUTCFullYear();
    const fy = `${year}-${String((year + 1) % 100).padStart(2, '0')}`;
    const { invoice, stored } = await prisma.$transaction(async (tx) => {
      const latest = await tx.invoice.findFirst({
        where: { number: { startsWith: `ISS-${year}-` } },
        orderBy: { number: 'desc' },
      });
      const latestSeq = latest?.number.match(/(\d+)$/)?.[1];
      const seq = latestSeq ? Number(latestSeq) + 1 : 1;
      const number = `ISS-${year}-${String(seq).padStart(4, '0')}`;
      const invoice = await tx.invoice.create({
        data: {
          userId: user.id,
          workspaceId: workspaceId ?? null,
          number,
          financialYear: fy,
          sequence: seq,
          amountMinor,
          taxMinor: 0,
          currency,
          status: 'ISSUED',
          paidAt: null,
          metadata: {
            credits,
            lines: [{ description: `${credits} Credit Top-up Package`, amount: amountMinor }],
          },
        },
      });
      const payload = {
        gatewayEventId,
        eventType: 'payment.captured',
        data: {
          userId: user.id,
          workspaceId: workspaceId ?? null,
          gatewayPaymentId,
          invoiceId: invoice.id,
          credits,
          amountMinor,
          currency,
        },
      };
      const stored = await tx.paymentWebhookEvent.create({
        data: {
          gateway: 'none',
          gatewayEventId,
          eventType: 'payment.captured',
          payload: payload as any,
          signatureHash: createHash('sha256').update(gatewayEventId).digest('hex'),
        },
      });
      return { invoice, stored };
    });

    try {
      await enqueue(QueueName.system, 'payment-settlement', { task: 'payment-settlement', referenceId: stored.id }, {
        jobId: `payment:${stored.id}:attempt:0`,
        attempts: 3,
        backoff: { type: 'exponential', delay: 1000 },
      });
    } catch {
      // Queue offline: stored event will be processed by system scanner on next cycle.
    }

    return NextResponse.json({
      success: true,
      invoice: {
        id: invoice.id,
        number: invoice.number,
        amountMinor: invoice.amountMinor,
        status: invoice.status,
      },
    });
  } catch (error) {
    return apiError(error, 'Unable to initialize checkout.');
  }
}
