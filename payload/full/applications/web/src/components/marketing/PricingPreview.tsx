import Link from 'next/link';
import { Check } from 'lucide-react';

export interface PricingPreviewProps {
  plans: Array<{
    id: string;
    name: string;
    price: string;
    cadence: string;
    description: string;
    features: string[];
    highlighted?: boolean;
    cta: { label: string; href: string };
  }>;
}

export function PricingPreview({ plans }: PricingPreviewProps) {
  return (
    <section className="pricingPreview">
      <header>
        <span className="ui-eyebrow">Pricing preview</span>
        <h2 className="ui-display-md">Simple, scalable plans with transparent credits.</h2>
        <p className="ui-muted">No setup fees. Cancel or change plans anytime. Save up to 20% with annual billing.</p>
      </header>
      <div className="pricingPreview__grid">
        {plans.map((p) => (
          <article
            key={p.id}
            className={`pricingPreview__card${p.highlighted ? ' pricingPreview__card--highlighted' : ''}`}
          >
            <header>
              <h3 className="ui-title">{p.name}</h3>
              <p className="ui-muted">{p.description}</p>
            </header>
            <p className="pricingPreview__price">
              <strong className="ui-numeric">{p.price}</strong>
              <span>{p.cadence}</span>
            </p>
            <ul>
              {p.features.map((f) => (
                <li key={f}>
                  <Check size={14} aria-hidden="true" /> {f}
                </li>
              ))}
            </ul>
            <Link href={p.cta.href} className={`ui-btn ${p.highlighted ? 'ui-btn--primary' : 'ui-btn--secondary'} ui-btn--md ui-btn--block`}>
              {p.cta.label}
            </Link>
          </article>
        ))}
      </div>
      <p className="ui-muted pricingPreview__note">
        Need help comparing? Use the calculator on the full{' '}
        <Link href="/pricing" className="ui-btn ui-btn--link ui-btn--sm">pricing page</Link>.
      </p>
    </section>
  );
}
