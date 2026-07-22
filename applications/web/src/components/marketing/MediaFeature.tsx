import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { FeatureProductAsset } from './assets/FeatureProductAsset';
import type { MarketingAssetId } from '@/data/marketing-assets';

export interface MediaFeatureProps {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  asset: MarketingAssetId;
  bullets?: string[];
  cta?: { label: string; href: string };
  align?: 'left' | 'right';
}

/**
 * MediaFeature — a focused feature module that leads with a generated product
 * visual and supports it with real copy, bullets and a single CTA.
 */
export function MediaFeature({
  eyebrow,
  title,
  body,
  asset,
  bullets,
  cta,
  align = 'right',
}: MediaFeatureProps) {
  return (
    <div className={`mediaFeature${align === 'left' ? ' mediaFeature--left' : ''}`}>
      <div className="mediaFeature__copy">
        {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
        <h3 className="ui-title">{title}</h3>
        {body && <p className="ui-body">{body}</p>}
        {bullets && bullets.length > 0 && (
          <ul className="featureBand__list">
            {bullets.map((b) => (
              <li key={b}>
                <ArrowRight size={15} aria-hidden="true" /> {b}
              </li>
            ))}
          </ul>
        )}
        {cta && (
          <Link href={cta.href} className="ui-btn ui-btn--link ui-btn--sm">
            {cta.label} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
      <FeatureProductAsset asset={asset} align={align} />
    </div>
  );
}
