'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Field, Input } from '@iss/ui';
import { Check, Lock, ShieldCheck } from 'lucide-react';

export interface PlanInfo {
  id: string;
  name: string;
  priceMinor: number;
  annualPriceMinor: number;
  currency: string;
  credits: number;
  annualCredits: number;
  trialDays: number;
  features: string[];
}

const ANNUAL_DISCOUNT = 0.2;
const CURRENCY_SYMBOL: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function formatMinor(minor: number, currency: string): string {
  const symbol = CURRENCY_SYMBOL[currency] ?? '';
  const amount = (minor / 100).toLocaleString(undefined, { maximumFractionDigits: 2 });
  return `${symbol}${amount}`;
}

interface ApiPlan {
  code: string;
  name: string;
  monthlyCredits: number;
  priceMinor: number;
  annualCredits?: number;
  annualPriceMinor?: number;
  currency: string;
  trialDays: number;
  features: unknown[];
}

function apiToPlan(p: ApiPlan): PlanInfo {
  const features = p.features.filter((f): f is string => typeof f === 'string');
  return {
    id: p.code,
    name: p.name,
    priceMinor: p.priceMinor,
    annualPriceMinor: p.annualPriceMinor ?? p.priceMinor * 12,
    currency: p.currency,
    credits: p.monthlyCredits,
    annualCredits: p.annualCredits ?? p.monthlyCredits * 12,
    trialDays: p.trialDays,
    features: features.length > 0 ? features : [`${p.monthlyCredits.toLocaleString()} credits / month`],
  };
}

export interface CheckoutClientProps {
  initialPlans: Record<string, PlanInfo>;
  initialPlanId?: string;
  initialCadence?: 'month' | 'year';
  initialCoupon?: string;
  initialWorkspaceId?: string;
}

export function CheckoutClient({
  initialPlans,
  initialPlanId,
  initialCadence,
  initialCoupon,
  initialWorkspaceId,
}: CheckoutClientProps) {
  const router = useRouter();
  const [plans, setPlans] = useState<Record<string, PlanInfo>>(initialPlans);
  const [planId, setPlanId] = useState<string>(
    initialPlanId && initialPlans[initialPlanId]
      ? initialPlanId
      : (Object.keys(initialPlans)[0] ?? 'free'),
  );
  const [cadence, setCadence] = useState<'month' | 'year'>(
    initialCadence === 'year' || initialCadence === 'month' ? initialCadence : 'month'
  );
  const [coupon, setCoupon] = useState(initialCoupon ?? '');
  const [workspaceId, setWorkspaceId] = useState<string | undefined>(initialWorkspaceId);
  const [couponState, setCouponState] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (workspaceId) return;
    let active = true;
    fetch('/api/workspaces')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`status ${res.status}`))))
      .then((data: { workspaces?: Array<{ id: string }> }) => {
        if (!active) return;
        const first = data.workspaces?.[0]?.id;
        if (first) {
          setWorkspaceId(first);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [workspaceId]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/billing/plans', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`status ${res.status}`))))
      .then((data: { plans?: ApiPlan[] }) => {
        if (cancelled) return;
        const next: Record<string, PlanInfo> = {};
        for (const p of data.plans ?? []) {
          const info = apiToPlan(p);
          next[info.id] = info;
        }
        if (Object.keys(next).length > 0) {
          setPlans(next);
          if (!initialPlanId || !next[initialPlanId]) {
            const first = Object.keys(next)[0] as keyof typeof next;
            setPlanId(first);
          }
        }
      })
      .catch(() => {
        // Keep server-rendered plans if the API is unreachable.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialCoupon) {
      applyCoupon(initialCoupon);
    }
  }, [initialCoupon]);

  const plan = plans[planId] ?? Object.values(plans)[0];
  const priceMinor = plan ? (cadence === 'year' ? plan.annualPriceMinor : plan.priceMinor) : 0;
  const credits = plan ? (cadence === 'year' ? plan.annualCredits : plan.credits) : 0;
  const currency = plan?.currency ?? 'USD';

  const applyCoupon = async (codeToVerify?: string) => {
    const code = (typeof codeToVerify === 'string' ? codeToVerify : coupon).toUpperCase();
    if (!code) return;
    setCouponState('checking');
    setCouponMessage(null);
    try {
      const res = await fetch(`/api/billing/coupons/${encodeURIComponent(code)}`);
      if (res.ok) {
        const data = await res.json() as { message?: string };
        setCouponState('valid');
        setCouponMessage(data.message ?? `Coupon "${code}" applied.`);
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
    if (!plan) return;
    setSubmitting(true);
    setError(null);
    try {
      if (priceMinor === 0) {
        router.push('/app');
        return;
      }

      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountMinor: priceMinor,
          credits,
          currency: plan.currency,
          workspaceId,
        }),
      });
      if (res.ok) {
        const data = await res.json() as { redirectUrl?: string };
        if (data.redirectUrl) {
          window.location.href = data.redirectUrl;
        } else {
          router.push('/purchase/success');
        }
      } else {
        const data = await res.json() as { error?: string };
        setError(data.error || 'We could not start checkout. Please try again.');
      }
    } catch {
      setError('We could not start checkout. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const planList = Object.values(plans);

  return (
    <div className="checkout" data-analytics-id="page-checkout">
      <header>
        <h1 className="ui-headline">Complete your plan</h1>
        <p className="ui-muted">Transparent pricing, no setup fees, cancel any time from the billing page.</p>
      </header>

      {planList.length === 0 ? (
        <div className="ui-page-state">
          <p className="ui-muted">No plans are available right now. Please contact support.</p>
        </div>
      ) : (
        <div className="checkout__grid">
          <section className="checkout__plans" aria-label="Choose your plan">
            {planList.map((p) => (
              <button
                type="button"
                key={p.id}
                className={'checkout__plan' + (p.id === planId ? ' checkout__plan--active' : '')}
                onClick={() => setPlanId(p.id)}
                aria-pressed={p.id === planId}
              >
                <strong>{p.name}</strong>
                <span className="ui-numeric">
                  {p.priceMinor === 0 ? 'Free' : `${formatMinor(cadence === 'year' ? p.annualPriceMinor : p.priceMinor, p.currency)}`}
                </span>
                <small className="ui-muted">
                  {cadence === 'year'
                    ? `${p.annualCredits.toLocaleString()} credits / year`
                    : `${p.credits.toLocaleString()} credits / month`}
                </small>
              </button>
            ))}
          </section>

          <section className="checkout__summary" aria-label="Order summary">
            <h2 className="ui-title">Order summary</h2>
            <dl className="checkout__summaryList">
              <div>
                <dt>Plan</dt>
                <dd>{plan?.name ?? '—'}</dd>
              </div>
              <div>
                <dt>Credits</dt>
                <dd className="ui-numeric">{credits.toLocaleString()}</dd>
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
                      Annual
                    </button>
                  </div>
                </dd>
              </div>
              <div className="checkout__summaryTotal">
                <dt>Plan price</dt>
                <dd className="ui-numeric">{formatMinor(priceMinor, currency)}</dd>
              </div>
            </dl>
            <p className="ui-muted" style={{ fontSize: 'var(--font-size-xs)' }}>
              Final tax and local billing details will be calculated at checkout.
            </p>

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
                    onClick={() => applyCoupon()}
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
              disabled={submitting || !plan}
              data-analytics-id="checkout-submit"
            >
              {submitting ? 'Starting checkout...' : `Pay ${formatMinor(priceMinor, currency)} and continue`}
            </button>
            <p className="checkout__reassurance">
              <Lock size={14} aria-hidden="true" /> Encrypted by Stripe. We never see your card details.
              You can cancel any time from the billing page.
            </p>
            <p className="checkout__reassurance">
              <ShieldCheck size={14} aria-hidden="true" /> Private object storage · Encrypted transport · Role-based access.
            </p>
          </section>
        </div>
      )}
      <p className="ui-muted">
        <Link href="/pricing">Back to plans</Link>
      </p>
    </div>
  );
}
