'use client';

import { useEffect, useRef, useState } from 'react';
import { MarketingAsset } from './MarketingAsset';
import { AssetCaption } from './AssetCaption';
import { getMarketingAsset, type MarketingAssetId, type MobilePosition } from '@/data/marketing-assets';

export interface FeatureProductAssetProps {
  asset: MarketingAssetId;
  alt?: string;
  /** Place the visual on the left or right of the copy. */
  align?: 'left' | 'right';
  theme?: 'light' | 'dark';
  caption?: string;
  /** Optional numbered annotation shown on the visual corner. */
  annotation?: string;
  mobilePosition?: MobilePosition;
  sizes?: string;
  className?: string;
}

/**
 * FeatureProductAsset — below-the-fold product visual. Supports left/right
 * alignment, light/dark surfaces, an optional numbered annotation, and an
 * intersection-based reveal. All motion is disabled under reduced-motion.
 */
export function FeatureProductAsset({
  asset,
  alt,
  align = 'right',
  theme = 'dark',
  caption,
  annotation,
  mobilePosition = 'bottom',
  sizes,
  className,
}: FeatureProductAssetProps) {
  const record = getMarketingAsset(asset);
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`featureProductAsset${className ? ` ${className}` : ''}${
        align === 'left' ? ' featureProductAsset--left' : ' featureProductAsset--right'
      } theme--${theme}${revealed ? ' is-revealed' : ''}`}
      data-mobile={mobilePosition}
    >
      <div className="featureProductAsset__media">
        <MarketingAsset
          src={record.src}
          alt={alt ?? record.alt}
          width={record.width}
          height={record.height}
          sizes={sizes}
        />
        {annotation && <span className="featureProductAsset__annotation ui-numeric">{annotation}</span>}
      </div>
      {caption && <AssetCaption align="start">{caption}</AssetCaption>}
    </div>
  );
}
