'use client';

import { MarketingAsset } from './MarketingAsset';
import { AssetGlow } from './AssetGlow';
import { AssetCaption } from './AssetCaption';
import { getMarketingAsset, type MarketingAssetId } from '@/data/marketing-assets';

export interface HeroProductAssetProps {
  /** Asset id from the central manifest (ast1–ast3 for heroes). */
  asset: MarketingAssetId;
  priority?: boolean;
  alt?: string;
  sizes?: string;
  className?: string;
  /** Optional proof badge rendered outside the image frame. */
  proofBadge?: string;
}

/**
 * HeroProductAsset — large product visual for homepage and landing heroes.
 * Composes the MarketingAsset with an organic gradient glow, a soft shadow,
 * a controlled floating effect (disabled under reduced-motion), and an
 * optional proof badge. No outer card.
 */
export function HeroProductAsset({
  asset,
  priority,
  alt,
  sizes,
  className,
  proofBadge,
}: HeroProductAssetProps) {
  const record = getMarketingAsset(asset);
  const isPriority = priority ?? record.priority;

  return (
    <div className={`heroProductAsset${className ? ` ${className}` : ''}`}>
      <AssetGlow tone={asset === 'ast3' ? 'ruby' : asset === 'ast2' ? 'sherbet' : 'indigo'} />
      <div className="heroProductAsset__float">
        <MarketingAsset
          src={record.src}
          alt={alt ?? record.alt}
          width={record.width}
          height={record.height}
          priority={isPriority}
          sizes={sizes}
        />
      </div>
      {proofBadge && <span className="heroProductAsset__badge">{proofBadge}</span>}
      <AssetCaption>{record.caption}</AssetCaption>
    </div>
  );
}
