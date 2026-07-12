import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { verifyAndNormalizePaymentWebhook } from '../../packages/billing/src/payment-webhooks';

const stripeSecret = 'stripe-test-webhook-secret-at-least-32-bytes';
const razorpaySecret = 'razorpay-test-webhook-secret-at-least-32-bytes';
const now = 1_720_000_000;

const stripeRaw = JSON.stringify({
  id: 'evt_native_1', type: 'payment_intent.succeeded',
  data: { object: { id: 'pi_native_1', amount_received: 999, currency: 'usd',
    metadata: { userId: 'user-1', workspaceId: 'workspace-1', credits: '10' } } },
});
const razorpayRaw = JSON.stringify({
  event: 'payment.captured',
  payload: { payment: { entity: { id: 'pay_native_1', amount: 999, currency: 'INR',
    notes: { userId: 'user-1', workspaceId: 'workspace-1', credits: '10' } } } },
});

describe('native payment webhook verification', () => {
  it('verifies and normalizes a native Stripe payment_intent fixture', () => {
    const signature = createHmac('sha256', stripeSecret).update(`${now}.${stripeRaw}`).digest('hex');
    expect(verifyAndNormalizePaymentWebhook({ gateway: 'stripe', rawBody: stripeRaw,
      headers: new Headers({ 'stripe-signature': `t=${now},v1=bad,v1=${signature}` }), secret: stripeSecret, nowSeconds: now,
    })).toMatchObject({ gatewayEventId: 'evt_native_1', eventType: 'payment_intent.succeeded', data: { gatewayPaymentId: 'pi_native_1', currency: 'USD' } });
  });

  it('rejects forged and stale Stripe signatures', () => {
    expect(() => verifyAndNormalizePaymentWebhook({ gateway: 'stripe', rawBody: stripeRaw,
      headers: new Headers({ 'stripe-signature': `t=${now},v1=${'0'.repeat(64)}` }), secret: stripeSecret, nowSeconds: now,
    })).toThrow(/signature/i);
    const signature = createHmac('sha256', stripeSecret).update(`${now}.${stripeRaw}`).digest('hex');
    expect(() => verifyAndNormalizePaymentWebhook({ gateway: 'stripe', rawBody: stripeRaw,
      headers: new Headers({ 'stripe-signature': `t=${now},v1=${signature}` }), secret: stripeSecret, nowSeconds: now + 301,
    })).toThrow(/timestamp/i);
  });

  it('verifies and normalizes a native Razorpay payment.captured fixture', () => {
    const signature = createHmac('sha256', razorpaySecret).update(razorpayRaw).digest('hex');
    expect(verifyAndNormalizePaymentWebhook({ gateway: 'razorpay', rawBody: razorpayRaw,
      headers: new Headers({ 'x-razorpay-signature': signature, 'x-razorpay-event-id': 'rzp-event-1' }), secret: razorpaySecret,
    })).toMatchObject({ gatewayEventId: 'rzp-event-1', eventType: 'payment.captured', data: { gatewayPaymentId: 'pay_native_1', currency: 'INR' } });
  });

  it('rejects forged Razorpay signatures and disabled gateways', () => {
    expect(() => verifyAndNormalizePaymentWebhook({ gateway: 'razorpay', rawBody: razorpayRaw,
      headers: new Headers({ 'x-razorpay-signature': '0'.repeat(64), 'x-razorpay-event-id': 'rzp-event-1' }), secret: razorpaySecret,
    })).toThrow(/signature/i);
    expect(() => verifyAndNormalizePaymentWebhook({ gateway: 'none', rawBody: '{}', headers: new Headers(), secret: '' })).toThrow(/disabled/i);
  });

  it('enforces a 32-byte webhook secret minimum', () => {
    expect(() => verifyAndNormalizePaymentWebhook({ gateway: 'stripe', rawBody: stripeRaw, headers: new Headers(), secret: 'short' })).toThrow(/32 bytes/i);
  });
});
