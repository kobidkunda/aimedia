import type { CSSProperties } from 'react';

export type BrandVariant = 'light' | 'dark' | 'auto';
export type BrandSize = 'sm' | 'md' | 'lg';

export interface BrandMarkProps {
  variant?: BrandVariant;
  size?: BrandSize;
  /** Show the complete wordmark. When false, render the app mark only. */
  showWordmark?: boolean;
  /** @deprecated The approved Kalpivo asset is fixed and this value is ignored. */
  label?: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

const heights: Record<BrandSize, number> = { sm: 22, md: 28, lg: 36 };

/**
 * Canonical Kalpivo logo renderer.
 *
 * This keeps the old BrandMark import contract so the rebrand can be rolled out
 * without editing every shell in the same pull request. The wordmark itself is
 * always loaded from the approved SVG asset instead of being recreated with CSS.
 */
export function BrandMark({
  variant = 'auto',
  size = 'md',
  showWordmark = true,
  className,
  style,
  ariaLabel = 'Kalpivo',
}: BrandMarkProps) {
  const height = heights[size];
  const reversed = variant === 'dark';
  const src = showWordmark
    ? reversed
      ? '/brand/kalpivo-logo-reversed.svg'
      : '/brand/kalpivo-logo-primary.svg'
    : reversed
      ? '/brand/kalpivo-mark-reversed.svg'
      : '/brand/kalpivo-mark-primary.svg';

  return (
    <span
      className={['kalpivo-brand', `kalpivo-brand--${variant}`, className]
        .filter(Boolean)
        .join(' ')}
      style={{ display: 'inline-flex', alignItems: 'center', ...style }}
      aria-label={ariaLabel}
      role="img"
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={showWordmark ? Math.round(height * 4.24) : height}
        height={height}
        className="kalpivo-brand__asset"
      />
    </span>
  );
}
