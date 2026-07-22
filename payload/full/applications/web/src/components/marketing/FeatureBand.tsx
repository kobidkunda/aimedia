import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { FeatureProductAsset } from './assets/FeatureProductAsset';
import type { MarketingAssetId, MobilePosition } from '@/data/marketing-assets';

export interface FeatureBandProps {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  bullets?: string[];
  cta?: { label: string; href: string };
  asset?: MarketingAssetId;
  align?: 'left' | 'right';
  theme?: 'light' | 'dark';
  annotation?: string;
  mobilePosition?: MobilePosition;
  /** Cream interlude band variant. */
  cream?: boolean;
  inverse?: boolean;
  children?: ReactNode;
}

/**
 * FeatureBand — alternating two-column section pairing real copy with a
 * generated product visual. The visual is never the only source of meaning:
 * copy, bullets and CTA are real semantic HTML.
 */
export function FeatureBand({
  id,
  eyebrow,
  title,
  body,
  bullets,
  cta,
  asset,
  align = 'right',
  theme = 'dark',
  annotation,
  mobilePosition = 'bottom',
  cream = false,
  inverse = false,
  children,
}: FeatureBandProps) {
  return (
    <section
      id={id}
      className={`featureBand${cream ? ' featureBand--cream' : ''}${inverse ? ' featureBand--inverse' : ''}`}
    >
      <div className="featureBand__inner">
        <div className="featureBand__copy">
          {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
          <h2 className="ui-display-md">{title}</h2>
          {body && <p className="ui-body">{body}</p>}
          {bullets && bullets.length > 0 && (
            <ul className="featureBand__list">
              {bullets.map((b) => (
                <li key={b}>
                  <Check size={16} aria-hidden="true" /> {b}
                </li>
              ))}
            </ul>
          )}
          {cta && (
            <Link href={cta.href} className="ui-btn ui-btn--primary ui-btn--md">
              {cta.label} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
          {children}
        </div>
        {asset && (
          <FeatureProductAsset
            asset={asset}
            align={align}
            theme={theme}
            annotation={annotation}
            mobilePosition={mobilePosition}
          />
        )}
      </div>
    </section>
  );
}
