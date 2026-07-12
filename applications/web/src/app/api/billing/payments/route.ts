import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';

import prisma from '@iss/db';
import { enqueue, QueueName } from '@iss/queue';

type PaymentSucceeded = {
  id: string;
  type: 'payment.succeeded';
  data: { userId: string; workspaceId: string | null; gatewayPaymentId: string; credits: number; amountMinor: number; currency: string };
};

function parseEvent(raw: string): PaymentSucceeded | null {
  try {
    const value = JSON.parse(raw) as PaymentSucceeded;
    const data = value?.data;
    if (!value.id || value.type !== 'payment.succeeded' || !data?.userId || !data.gatewayPaymentId ||
        (data.workspaceId !== null && typeof data.workspaceId !== 'string') ||
        !Number.isInteger(data.credits) || data.credits <= 0 ||
        !Number.isInteger(data.amountMinor) || data.amountMinor <= 0 ||
        typeof data.currency !== 'string' || !/^[A-Z]{3}$/.test(data.currency)) return null;
    return value;
  } catch { return null; }
}

function verify(raw: string, supplied: string | null, secret: string): boolean {
  if (!supplied || Buffer.byteLength(secret) < 16 || !/^[a-f\d]{64}$/i.test(supplied)) return false;
  const expected = createHmac('sha256', secret).update(raw).digest();
  const actual = Buffer.from(supplied, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function POST(request: Request) {
  const gateway = request.headers.get('x-payment-gateway');
  const secret = gateway === 'stripe' ? process.env.STRIPE_WEBHOOK_SECRET : gateway === 'razorpay' ? process.env.RAZORPAY_WEBHOOK_SECRET : undefined;
  const raw = await request.text();
  if (!gateway || !secret || !verify(raw, request.headers.get('x-payment-signature'), secret)) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }
  const event = parseEvent(raw);
  if (!event) return NextResponse.json({ error: 'Unsupported payment event.' }, { status: 400 });

  try {
    const stored = await prisma.paymentWebhookEvent.create({ data: {
      gateway, gatewayEventId: event.id, eventType: event.type,
      payload: event as unknown as Prisma.InputJsonValue,
      signatureHash: createHash('sha256').update(request.headers.get('x-payment-signature')!).digest('hex'),
    } });
    try {
      await enqueue(QueueName.system, 'payment-settlement', { task: 'payment-settlement', referenceId: stored.id }, { jobId: `payment:${stored.id}` });
    } catch {
      // PostgreSQL PENDING state is the durable recovery signal; the system scanner republishes it.
    }
    return NextResponse.json({ accepted: true, eventId: stored.id }, { status: 202 });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ error: 'Webhook event already received.' }, { status: 409 });
    }
    console.error('payment_webhook_ingestion_failed', { gateway, eventType: event.type });
    return NextResponse.json({ error: 'Unable to durably accept webhook.' }, { status: 503 });
  }
}
