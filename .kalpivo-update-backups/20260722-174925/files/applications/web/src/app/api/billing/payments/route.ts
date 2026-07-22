import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { enqueue, QueueName } from '@iss/queue';
import { verifyAndNormalizePaymentWebhook, type SupportedPaymentGateway } from '@iss/billing';

export async function POST(request: Request) {
  const gateway = (process.env.PAYMENT_GATEWAY ?? 'none') as SupportedPaymentGateway;
  const secret = gateway === 'stripe' ? process.env.STRIPE_WEBHOOK_SECRET : gateway === 'razorpay' ? process.env.RAZORPAY_WEBHOOK_SECRET : undefined;
  const raw = await request.text();
  let event;
  try {
    event = verifyAndNormalizePaymentWebhook({ gateway, rawBody: raw, headers: request.headers, secret: secret ?? '' });
  } catch {
    return NextResponse.json({ error: 'Invalid or unsupported payment webhook.' }, { status: 401 });
  }

  try {
    const stored = await prisma.paymentWebhookEvent.create({ data: {
      gateway, gatewayEventId: event.gatewayEventId, eventType: event.eventType,
      payload: event as unknown as Prisma.InputJsonValue,
      signatureHash: createHash('sha256').update(request.headers.get(gateway === 'stripe' ? 'stripe-signature' : 'x-razorpay-signature') ?? '').digest('hex'),
    } });
    try {
      await enqueue(QueueName.system, 'payment-settlement', { task: 'payment-settlement', referenceId: stored.id }, {
        jobId: `payment:${stored.id}:attempt:0`, attempts: 3, backoff: { type: 'exponential', delay: 1_000 },
      });
    } catch {
      // PostgreSQL PENDING state is the durable recovery signal; the system scanner republishes it.
    }
    return NextResponse.json({ accepted: true, eventId: stored.id }, { status: 202 });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ error: 'Webhook event already received.' }, { status: 409 });
    }
    console.error('payment_webhook_ingestion_failed', { gateway, eventType: event.eventType });
    return NextResponse.json({ error: 'Unable to durably accept webhook.' }, { status: 503 });
  }
}
