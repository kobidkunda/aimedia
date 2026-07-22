'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { CSSProperties } from 'react';

export interface MarketingAssetProps {
  /** Public path to the PNG fallback (e.g. /assets/marketing/ast1.png). */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Preload above-the-fold assets only. */
  priority?: boolean;
  /** Responsive sizes attribute for the generated variants. */
  sizes?: string;
  className?: string;
  /** Decorative images expose an empty alt and are hidden from AT. */
  decorative?: boolean;
  caption?: string;
  /** Inline style (used for controlled floating / glow composition). */
  style?: CSSProperties;
}

/**
 * MarketingAsset — the single image primitive for generated product visuals.
 *
 * Uses next/image so AVIF/WebP variants are served automatically, keeps the
 * natural aspect ratio via explicit width/height (zero layout shift), prevents
 * drag/selection, and degrades to a labelled placeholder if the image fails.
 */
export function MarketingAsset({
  src,
  alt,
  width,
  height,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 60vw, 760px',
  className,
  decorative = false,
  caption,
  style,
}: MarketingAssetProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  return (
    <figure
      className={`marketingAsset${className ? ` ${className}` : ''}${
        status === 'loading' ? ' marketingAsset--loading' : ''
      }${status === 'error' ? ' marketingAsset--error' : ''}`}
      style={style}
    >
      <div className="marketingAsset__frame" style={{ aspectRatio: `${width} / ${height}` }}>
        {status === 'loading' && <span className="marketingAsset__skeleton" aria-hidden="true" />}
        {status === 'error' ? (
          <span className="marketingAsset__fallback" role="img" aria-label={decorative ? undefined : alt}>
            {decorative ? '' : alt}
          </span>
        ) : (
          <Image
            src={src}
            alt={decorative ? '' : alt}
            width={width}
            height={height}
            priority={priority}
            loading={priority ? undefined : 'lazy'}
            sizes={sizes}
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
            className="marketingAsset__img"
            draggable={false}
          />
        )}
      </div>
      {caption && !decorative && <figcaption className="assetCaption">{caption}</figcaption>}
    </figure>
  );
}
