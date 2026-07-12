import { createHmac, timingSafeEqual } from 'node:crypto';

export type SupportedPaymentGateway = 'stripe' | 'razorpay' | 'none';
export type NormalizedPaymentWebhook = {
  gatewayEventId: string;
  eventType: 'payment_intent.succeeded' | 'payment.captured';
  data: { userId: string; workspaceId: string | null; gatewayPaymentId: string; credits: number; amountMinor: number; currency: string };
};

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('Malformed payment event');
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== 'string' || !value) throw new Error('Malformed payment event');
  return value;
}
function positiveInteger(value: unknown): number {
  const number = typeof value === 'string' ? Number(value) : value;
  if (!Number.isSafeInteger(number) || Number(number) <= 0) throw new Error('Malformed payment event');
  return Number(number);
}
function equalHex(expected: Buffer, supplied: string): boolean {
  if (!/^[a-f\d]{64}$/i.test(supplied)) return false;
  const actual = Buffer.from(supplied, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
function workspaceId(value: unknown): string | null {
  return value === undefined || value === null || value === '' ? null : string(value);
}

export function verifyAndNormalizePaymentWebhook(input: {
  gateway: SupportedPaymentGateway; rawBody: string; headers: Headers; secret: string;
  nowSeconds?: number; stripeToleranceSeconds?: number;
}): NormalizedPaymentWebhook {
  if (input.gateway === 'none') throw new Error('Payment webhook ingestion is disabled');
  if (Buffer.byteLength(input.secret) < 32) throw new Error('Payment webhook secret must contain at least 32 bytes');

  if (input.gateway === 'stripe') {
    const header = input.headers.get('stripe-signature');
    if (!header) throw new Error('Invalid Stripe signature');
    const parts = header.split(',').map((part) => part.trim().split('=', 2));
    const timestampRaw = parts.find(([key]) => key === 't')?.[1];
    const signatures = parts.filter(([key]) => key === 'v1').map(([, value]) => value ?? '');
    const timestamp = Number(timestampRaw);
    if (!Number.isSafeInteger(timestamp) || signatures.length === 0) throw new Error('Invalid Stripe signature');
    const now = input.nowSeconds ?? Math.floor(Date.now() / 1000);
    if (Math.abs(now - timestamp) > (input.stripeToleranceSeconds ?? 300)) throw new Error('Stripe signature timestamp outside tolerance');
    const expected = createHmac('sha256', input.secret).update(`${timestamp}.${input.rawBody}`).digest();
    if (!signatures.some((signature) => equalHex(expected, signature))) throw new Error('Invalid Stripe signature');
    const event = object(JSON.parse(input.rawBody));
    if (event.type !== 'payment_intent.succeeded') throw new Error('Unsupported Stripe event');
    const intent = object(object(object(event.data).object));
    const metadata = object(intent.metadata);
    const currency = string(intent.currency).toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error('Malformed payment event');
    return { gatewayEventId: string(event.id), eventType: 'payment_intent.succeeded', data: {
      userId: string(metadata.userId), workspaceId: workspaceId(metadata.workspaceId), gatewayPaymentId: string(intent.id),
      credits: positiveInteger(metadata.credits), amountMinor: positiveInteger(intent.amount_received), currency,
    } };
  }

  const signature = input.headers.get('x-razorpay-signature');
  const eventId = input.headers.get('x-razorpay-event-id');
  const expected = createHmac('sha256', input.secret).update(input.rawBody).digest();
  if (!signature || !eventId || !equalHex(expected, signature)) throw new Error('Invalid Razorpay signature');
  const event = object(JSON.parse(input.rawBody));
  if (event.event !== 'payment.captured') throw new Error('Unsupported Razorpay event');
  const payment = object(object(object(event.payload).payment).entity);
  const notes = object(payment.notes);
  const currency = string(payment.currency).toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) throw new Error('Malformed payment event');
  return { gatewayEventId: eventId, eventType: 'payment.captured', data: {
    userId: string(notes.userId), workspaceId: workspaceId(notes.workspaceId), gatewayPaymentId: string(payment.id),
    credits: positiveInteger(notes.credits), amountMinor: positiveInteger(payment.amount), currency,
  } };
}
