import type { CSSProperties } from 'react';

export type BrandVariant = 'light' | 'dark' | 'auto';
export type BrandSize = 'sm' | 'md' | 'lg';

export interface BrandMarkProps {
  variant?: BrandVariant;
  size?: BrandSize;
  /** Show the wordmark next to the mark. When false, only the mark is rendered. */
  showWordmark?: boolean;
  /** Custom wordmark text. Defaults to "ISS". */
  label?: string;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

const sizeMap: Record<BrandSize, { mark: number; font: number }> = {
  sm: { mark: 22, font: 14 },
  md: { mark: 28, font: 16 },
  lg: { mark: 36, font: 20 },
};

/**
 * BrandMark renders the canonical ISS glyph and wordmark with light/dark/auto variants.
 * The glyph is a rotated geometric diamond composed of three indigo wedges, drawn as
 * inline SVG so it remains crisp at every size and on every surface.
 */
export function BrandMark({
  variant = 'auto',
  size = 'md',
  showWordmark = true,
  label = 'ISS',
  className,
  style,
  ariaLabel = 'ISS',
}: BrandMarkProps) {
  const { mark, font } = sizeMap[size];
  const surface =
    variant === 'auto' ? 'var(--ink)' : variant === 'dark' ? '#ffffff' : 'var(--ink)';

  return (
    <span
      className={['iss-brand', `iss-brand--${variant}`, className].filter(Boolean).join(' ')}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 10, ...style }}
      aria-label={ariaLabel}
    >
      <svg
        width={mark}
        height={mark}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="issMarkPrimary" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#533afd" />
            <stop offset="1" stopColor="#665efd" />
          </linearGradient>
          <linearGradient id="issMarkAccent" x1="6" y1="24" x2="26" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#f3aa62" />
            <stop offset="1" stopColor="#f96bee" />
          </linearGradient>
        </defs>
        <rect
          x="4"
          y="4"
          width="24"
          height="24"
          rx="6"
          fill="url(#issMarkPrimary)"
          transform="rotate(15 16 16)"
        />
        <path
          d="M11 21 L16 11 L21 21 Z"
          fill="url(#issMarkAccent)"
          opacity="0.92"
          transform="rotate(15 16 16)"
        />
        <circle cx="22" cy="11" r="2.5" fill="#f5e9d4" transform="rotate(15 16 16)" />
      </svg>
      {showWordmark && (
        <span
          className="iss-brand__wordmark"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: font,
            letterSpacing: '0.02em',
            color: surface,
          }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
