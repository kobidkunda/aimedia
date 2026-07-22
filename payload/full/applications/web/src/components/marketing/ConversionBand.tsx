import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

export interface ConversionBandProps {
  title: ReactNode;
  body?: ReactNode;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  reassurance?: string;
  cream?: boolean;
}

/** ConversionBand — closing call-to-action band used across public pages. */
export function ConversionBand({
  title,
  body,
  primaryCta,
  secondaryCta,
  reassurance,
  cream = false,
}: ConversionBandProps) {
  return (
    <section className={`conversionBand${cream ? ' conversionBand--cream' : ''}`}>
      <div className="conversionBand__inner">
        <div>
          <h2 className="ui-display-md">{title}</h2>
          {body && <p className="ui-body">{body}</p>}
          {reassurance && <p className="ui-muted conversionBand__reassurance">{reassurance}</p>}
        </div>
        <div className="conversionBand__actions">
          <Link href={primaryCta.href} className="ui-btn ui-btn--primary ui-btn--lg">
            {primaryCta.label} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          {secondaryCta && (
            <Link href={secondaryCta.href} className="ui-btn ui-btn--secondary ui-btn--lg">
              {secondaryCta.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
