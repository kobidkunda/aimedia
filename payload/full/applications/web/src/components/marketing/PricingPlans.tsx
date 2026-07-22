'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PlanFeature {
  label: string;
  included: boolean;
}

interface PricingPlanData {
  id: string;
  name: string;
  monthlyMinor: number;
  currency: string;
  credits: number;
  description: string;
  features: PlanFeature[];
  highlighted?: boolean;
  trialDays: number;
  teamSeats: number;
  maxProjects: number;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function formatPrice(minor: number, currency: string): string {
  const symbol = CURRENCY_SYMBOL[currency] ?? '';
  const amount = (minor / 100).toLocaleString(undefined, { maximumFractionDigits: 0 });
  return `${symbol}${amount}`;
}

function buildPlan(p: {
  code: string;
  name: string;
  monthlyCredits: number;
  priceMinor: number;
  currency: string;
  trialDays: number;
  teamSeats: number;
  maxProjects: number;
  features: unknown[];
}): PricingPlanData {
  const featureStrings = p.features
    .filter((f): f is string => typeof f === 'string')
    .map((label) => ({ label, included: true }));
  const freeFeatures = ['Standard models', 'Community support'];
  const baseFeatures: PlanFeature[] = featureStrings.length
    ? featureStrings
    : freeFeatures.map((label) => ({ label, included: true }));
  const isFree = p.priceMinor === 0;
  return {
    id: p.code,
    name: p.name,
    monthlyMinor: p.priceMinor,
    currency: p.currency,
    credits: p.monthlyCredits,
    description: isFree ? 'Try the core workflow.' : `${p.monthlyCredits.toLocaleString()} credits each billing period.`,
    features: baseFeatures,
    highlighted: p.code === 'pro',
    trialDays: p.trialDays,
    teamSeats: p.teamSeats,
    maxProjects: p.maxProjects,
  };
}

export function PricingPlans() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [plans, setPlans] = useState<PricingPlanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/billing/plans', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load plans (${res.status})`);
        return res.json();
      })
      .then((data: { plans?: Parameters<typeof buildPlan>[0][] }) => {
        if (cancelled) return;
        setPlans((data.plans ?? []).map(buildPlan));
        setLoading(false);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const yearly = billing === 'yearly';

  return (
    <section className="pricingPlans" aria-labelledby="pricing-heading">
      <div className="pricingPlans__head">
        <div>
          <span className="ui-eyebrow">Plans</span>
          <h2 id="pricing-heading" className="ui-display-md">Choose capacity without hidden limits.</h2>
          <p className="ui-muted">Annual billing saves 20%. Credits renew each billing period and do not roll over.</p>
        </div>
        <div className="pricingPlans__toggle" role="group" aria-label="Billing period">
          <button type="button" className={billing === 'monthly' ? 'is-active' : ''} aria-pressed={billing === 'monthly'} onClick={() => setBilling('monthly')}>Monthly</button>
          <button type="button" className={billing === 'yearly' ? 'is-active' : ''} aria-pressed={billing === 'yearly'} onClick={() => setBilling('yearly')}>Yearly · save 20%</button>
        </div>
      </div>
      {error ? (
        <div className="ui-page-state">
          <p className="ui-muted">We could not load plans right now. Please try again.</p>
        </div>
      ) : loading ? (
        <div className="pricingPlans__grid">
          {[0, 1, 2, 3].map((i) => (
            <article key={i} className="pricingPlan ui-card ui-card--md" aria-hidden="true">
              <div className="ui-skel ui-skel--title" />
              <div className="ui-skel ui-skel--price" />
              <div className="ui-skel ui-skel--line" />
              <div className="ui-skel ui-skel--line" />
            </article>
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="ui-page-state">
          <p className="ui-muted">No plans are available yet. Please check back shortly.</p>
        </div>
      ) : (
        <div className="pricingPlans__grid">
          {plans.map((plan) => {
            const monthlyEquivalent = yearly ? plan.monthlyMinor * 0.8 : plan.monthlyMinor;
            const annualCharge = plan.monthlyMinor * 12 * 0.8;
            const display = formatPrice(monthlyEquivalent, plan.currency);
            return (
              <article key={plan.id} className={`pricingPlan ui-card ui-card--md${plan.highlighted ? ' pricingPlan--highlighted' : ''}`}>
                {plan.highlighted && <span className="ui-badge ui-badge--accent">Recommended</span>}
                <h3 className="ui-title">{plan.name}</h3>
                <p className="ui-muted">{plan.description}</p>
                <p className="pricingPlan__price">
                  <strong className="ui-numeric">{plan.monthlyMinor === 0 ? 'Free' : `${display}${plan.monthlyMinor > 0 ? ' / mo' : ''}`}</strong>
                </p>
                {yearly && plan.monthlyMinor > 0 && <p className="pricingPlan__charge ui-muted">Charged {formatPrice(annualCharge, plan.currency)} yearly</p>}
                <dl className="pricingPlan__outputs">
                  <div><dt>Credits</dt><dd className="ui-numeric">{plan.credits.toLocaleString()}</dd></div>
                  <div><dt>Team seats</dt><dd className="ui-numeric">{plan.teamSeats}</dd></div>
                  <div><dt>Max projects</dt><dd className="ui-numeric">{plan.maxProjects > 0 ? plan.maxProjects.toLocaleString() : 'Unlimited'}</dd></div>
                </dl>
                <ul className="pricingPlan__features">
                  {plan.features.map((feature) => (
                    <li key={feature.label}>
                      {feature.included ? <Check size={15} aria-hidden="true" /> : <span aria-hidden="true" className="ui-dash">—</span>}
                      {' '}{feature.label}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.monthlyMinor === 0 ? '/signup' : `/signup?plan=${plan.id}&billing=${billing}`}
                  className={`ui-btn ${plan.highlighted ? 'ui-btn--primary' : 'ui-btn--secondary'} ui-btn--md ui-btn--block`}
                >
                  {plan.monthlyMinor === 0 ? 'Start free' : `Choose ${plan.name}`}
                </Link>
              </article>
            );
          })}
          <article className="pricingPlan pricingPlan--enterprise ui-card ui-card--md">
            <span className="ui-badge ui-badge--neutral">Enterprise</span>
            <h3 className="ui-title">Custom capacity and governance</h3>
            <p className="ui-muted">Volume credits, workspace controls, procurement support and a tailored rollout.</p>
            <Link href="/contact?intent=enterprise" className="ui-btn ui-btn--secondary ui-btn--md">Talk to sales</Link>
          </article>
        </div>
      )}
    </section>
  );
}
