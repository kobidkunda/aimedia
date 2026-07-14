'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Field, Input } from '@iss/ui';
import { Check, Lock, ShieldCheck } from 'lucide-react';

interface PlanInfo {
  id: string;
  name: string;
  price: number;
  cadence: 'month' | 'year';
  credits: number;
  features: string[];
}

const ANNUAL_DISCOUNT = 0.2;

export function CheckoutClient({ plans }: { plans: Record<string, PlanInfo> }) {
  const router = useRouter();
  const [planId, setPlanId] = useState<keyof typeof plans>('growth');
  const [cadence, setCadence] = useState<'month' | 'year'>('month');
  const [coupon, setCoupon] = useState('');
  const [couponState, setCouponState] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plan = plans[planId]!;
  const basePrice = plan.price;
  const discounted = cadence === 'year' ? basePrice * 12 * (1 - ANNUAL_DISCOUNT) : basePrice;
  const display = cadence === 'year' ? discounted / 12 : basePrice;
  const tax = +(display * 0.08).toFixed(2);
  const total = +(display + tax).toFixed(2);

  const applyCoupon = async () => {
    if (!coupon) return;
    setCouponState('checking');
    setCouponMessage(null);
    try {
      const res = await fetch(`/api/billing/coupons/${encodeURIComponent(coupon.toUpperCase())}`);
      if (res.ok) {
        const data = await res.json();
        setCouponState('valid');
        setCouponMessage(data.message ?? `Coupon "${coupon.toUpperCase()}" applied.`);
      } else {
        setCouponState('invalid');
        setCouponMessage('That coupon code is invalid or expired.');
      }
    } catch {
      setCouponState('invalid');
      setCouponMessage('That coupon code is invalid or expired.');
    }
  };

  const startCheckout = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId, cadence, coupon: couponState === 'valid' ? coupon : undefined }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.redirectUrl) {
          window.location.href = data.redirectUrl;
        } else {
          router.push('/purchase/success');
        }
      } else {
        setError('We could not start checkout. Please try again.');
      }
    } catch {
      setError('We could not start checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout" data-analytics-id="page-checkout">
      <header>
        <h1 className="ui-headline">Complete your plan</h1>
        <p className="ui-muted">Transparent pricing, no setup fees, cancel any time from the billing page.</p>
      </header>

      <div className="checkout__grid">
        <section className="checkout__plans" aria-label="Choose your plan">
          {Object.values(plans).map((p) => (
            <button
              type="button"
              key={p.id}
              className={'checkout__plan' + (p.id === planId ? ' checkout__plan--active' : '')}
              onClick={() => setPlanId(p.id as keyof typeof plans)}
              aria-pressed={p.id === planId}
            >
              <strong>{p.name}</strong>
              <span className="ui-numeric">
                {p.price === 0 ? 'Free' : `$${p.price} / mo`}
              </span>
              <small className="ui-muted">{p.credits.toLocaleString()} credits / month</small>
            </button>
          ))}
        </section>

        <section className="checkout__summary" aria-label="Order summary">
          <h2 className="ui-title">Order summary</h2>
          <dl className="checkout__summaryList">
            <div>
              <dt>Plan</dt>
              <dd>{plan.name}</dd>
            </div>
            <div>
              <dt>Credits</dt>
              <dd className="ui-numeric">{plan.credits.toLocaleString()}</dd>
            </div>
            <div>
              <dt>Billing</dt>
              <dd>
                <div className="ui-segmented" role="group" aria-label="Billing cadence">
                  <button
                    type="button"
                    className="ui-segmented__option"
                    aria-pressed={cadence === 'month'}
                    onClick={() => setCadence('month')}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    className="ui-segmented__option"
                    aria-pressed={cadence === 'year'}
                    onClick={() => setCadence('year')}
                  >
                    Annual <span className="ui-badge ui-badge--good">-20%</span>
                  </button>
                </div>
              </dd>
            </div>
            <div>
              <dt>Subtotal</dt>
              <dd className="ui-numeric">${display.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Estimated tax</dt>
              <dd className="ui-numeric">${tax.toFixed(2)}</dd>
            </div>
            <div className="checkout__summaryTotal">
              <dt>Total due today</dt>
              <dd className="ui-numeric">${total.toFixed(2)}</dd>
            </div>
          </dl>

          <div className="checkout__coupon">
            <Field id="coupon" label="Coupon" hint="Optional">
              <div className="checkout__couponRow">
                <Input
                  id="coupon"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="e.g. LAUNCH20"
                />
                <button
                  type="button"
                  className="ui-btn ui-btn--secondary ui-btn--sm"
                  onClick={applyCoupon}
                  disabled={!coupon || couponState === 'checking'}
                >
                  Apply
                </button>
              </div>
            </Field>
            {couponMessage && (
              <p
                className={
                  'checkout__couponMessage' +
                  (couponState === 'valid' ? ' checkout__couponMessage--good' : ' checkout__couponMessage--bad')
                }
                role={couponState === 'valid' ? 'status' : 'alert'}
              >
                {couponState === 'valid' ? <Check size={14} /> : null}
                {couponMessage}
              </p>
            )}
          </div>

          {error && (
            <div className="ui-empty ui-empty--error" role="alert">
              <p className="ui-empty__desc">{error}</p>
            </div>
          )}

          <button
            type="button"
            className="ui-btn ui-btn--primary ui-btn--lg ui-btn--block"
            onClick={startCheckout}
            disabled={submitting}
            data-analytics-id="checkout-submit"
          >
            {submitting ? 'Starting checkout...' : `Pay $${total.toFixed(2)} and continue`}
          </button>
          <p className="checkout__reassurance">
            <Lock size={14} aria-hidden="true" /> Encrypted by Stripe. We never see your card details.
            You can cancel any time from the billing page.
          </p>
          <p className="checkout__reassurance">
            <ShieldCheck size={14} aria-hidden="true" /> SOC 2 Type II · GDPR ready · 99.95% uptime SLA on Growth and above.
          </p>
        </section>
      </div>
    </div>
  );
}
