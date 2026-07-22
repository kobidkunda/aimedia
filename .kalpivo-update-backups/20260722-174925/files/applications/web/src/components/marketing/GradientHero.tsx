import Link from 'next/link';
import { ArrowRight, Upload } from 'lucide-react';
import type { ReactNode } from 'react';

export interface GradientHeroProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle: ReactNode;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  proof?: ReactNode;
  /** Visual: a sample mockup or product preview slot. */
  visual?: ReactNode;
  /** Transparent starter-credit line. */
  creditLine?: string;
}

export function GradientHero({
  eyebrow = 'New: visible watermark workflow',
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  proof,
  visual,
  creditLine = 'Start with 80 free credits. No credit card required.',
}: GradientHeroProps) {
  return (
    <section className="marketingHero">
      <div className="publicShell__mesh" aria-hidden="true">
        <div className="ui-mesh" />
        <div className="ui-mesh__veil" />
      </div>
      <div className="marketingHero__inner">
        <div className="marketingHero__copy">
          <span className="ui-eyebrow">{eyebrow}</span>
          <h1 className="ui-display-xl">{title}</h1>
          <p className="marketingHero__subtitle ui-subtitle">{subtitle}</p>
          <div className="marketingHero__actions">
            <Link href={primaryCta.href} className="ui-btn ui-btn--primary ui-btn--lg">
              {primaryCta.label} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {secondaryCta && (
              <Link href={secondaryCta.href} className="ui-btn ui-btn--secondary ui-btn--lg">
                <Upload size={16} aria-hidden="true" /> {secondaryCta.label}
              </Link>
            )}
          </div>
          {creditLine && <p className="marketingHero__creditLine ui-muted">{creditLine}</p>}
          {proof && <div className="marketingHero__proof">{proof}</div>}
        </div>
        {visual && <div className="marketingHero__visual">{visual}</div>}
      </div>
    </section>
  );
}
