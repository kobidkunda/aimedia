import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

export interface FinalConversionBandProps {
  title: ReactNode;
  body?: ReactNode;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  reassurance?: string;
}

export function FinalConversionBand({ title, body, primaryCta, secondaryCta, reassurance }: FinalConversionBandProps) {
  return (
    <section className="finalConversion ui-card ui-card--cream ui-card--lg">
      <div>
        <h2 className="ui-display-md">{title}</h2>
        {body && <p className="ui-body">{body}</p>}
        {reassurance && <p className="ui-muted finalConversion__reassurance">{reassurance}</p>}
      </div>
      <div className="finalConversion__actions">
        <Link href={primaryCta.href} className="ui-btn ui-btn--primary ui-btn--lg">
          {primaryCta.label} <ArrowRight size={16} aria-hidden="true" />
        </Link>
        {secondaryCta && (
          <Link href={secondaryCta.href} className="ui-btn ui-btn--secondary ui-btn--lg">
            {secondaryCta.label}
          </Link>
        )}
      </div>
    </section>
  );
}
