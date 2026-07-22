import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { HeroProductAsset } from './assets/HeroProductAsset';
import type { MarketingAssetId } from '@/data/marketing-assets';

export interface PageHeroProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle: ReactNode;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  proof?: ReactNode;
  /** Hero product visual (ast2/ast3 for landing heroes). */
  asset?: MarketingAssetId;
  /** Render the visual on the left for visual variety. */
  assetLeft?: boolean;
  priority?: boolean;
}

/** PageHero — landing-page hero that pairs copy with a generated product visual. */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  proof,
  asset,
  assetLeft = false,
  priority,
}: PageHeroProps) {
  const visual = asset ? (
    <HeroProductAsset asset={asset} priority={priority} />
  ) : (
    proof && <div className="marketingHero__proof">{proof}</div>
  );

  return (
    <section className={`pageHero${assetLeft ? ' pageHero--assetLeft' : ''}`}>
      <div className="publicShell__mesh" aria-hidden="true">
        <div className="ui-mesh" />
        <div className="ui-mesh__veil" />
      </div>
      <div className="pageHero__inner">
        <div className="pageHero__copy">
          {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
          <h1 className="ui-display-xl">{title}</h1>
          <p className="pageHero__subtitle ui-subtitle">{subtitle}</p>
          <div className="pageHero__actions">
            <Link href={primaryCta.href} className="ui-btn ui-btn--primary ui-btn--lg">
              {primaryCta.label} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {secondaryCta && (
              <Link href={secondaryCta.href} className="ui-btn ui-btn--secondary ui-btn--lg">
                {secondaryCta.label}
              </Link>
            )}
          </div>
          {asset ? null : proof ? <div className="pageHero__proof">{proof}</div> : null}
        </div>
        {visual && <div className="pageHero__visual">{visual}</div>}
      </div>
    </section>
  );
}
