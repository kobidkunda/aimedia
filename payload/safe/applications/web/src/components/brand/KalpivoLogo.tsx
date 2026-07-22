import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

export interface KalpivoLogoProps {
  variant?: 'primary' | 'reversed' | 'mono-dark' | 'mono-light' | 'mark' | 'full' | 'icon' | 'monochrome';
  size?: 'sm' | 'md' | 'lg' | 'hero' | 'xl';
  className?: string;
  href?: string;
  showTagline?: boolean;
  ariaLabel?: string;
}

const sizeMap = {
  sm: { mark: 24, wordmark: 102, stacked: 116 },
  md: { mark: 28, wordmark: 120, stacked: 136 },
  lg: { mark: 36, wordmark: 156, stacked: 176 },
  hero: { mark: 48, wordmark: 240, stacked: 272 },
  xl: { mark: 48, wordmark: 192, stacked: 216 },
} as const;

type AssetVariant = 'primary' | 'reversed' | 'mono-dark' | 'mono-light';

const wordmarkAssets: Record<AssetVariant, string> = {
  primary: '/brand/kalpivo-logo-primary.svg',
  reversed: '/brand/kalpivo-logo-reversed.svg',
  'mono-dark': '/brand/kalpivo-logo-monochrome-dark.svg',
  'mono-light': '/brand/kalpivo-logo-monochrome-light.svg',
};

const markAssets = {
  primary: '/brand/kalpivo-mark-primary.svg',
  reversed: '/brand/kalpivo-mark-reversed.svg',
} as const;

function assetVariant(variant: KalpivoLogoProps['variant']): AssetVariant {
  if (variant === 'reversed' || variant === 'mono-light') return variant;
  if (variant === 'monochrome') return 'mono-dark';
  return variant === 'mono-dark' ? 'mono-dark' : 'primary';
}

export const KalpivoLogo: React.FC<KalpivoLogoProps> = ({
  variant = 'full',
  size = 'md',
  className = '',
  href = '/',
  showTagline = false,
  ariaLabel = 'Kalpivo home',
}) => {
  const sizeConfig = sizeMap[size];
  const isIconOnly = variant === 'icon' || variant === 'mark';
  const resolvedVariant = assetVariant(variant);
  const isReversed = resolvedVariant === 'reversed' || resolvedVariant === 'mono-light';
  const wordmarkSrc = wordmarkAssets[resolvedVariant];
  const markSrc = markAssets[isReversed ? 'reversed' : 'primary'];
  const width = isIconOnly
    ? sizeConfig.mark
    : showTagline
      ? sizeConfig.stacked
      : sizeConfig.wordmark;
  const src = isIconOnly
    ? markSrc
    : showTagline && resolvedVariant === 'primary'
      ? '/brand/kalpivo-logo-stacked-tagline.svg'
      : wordmarkSrc;

  const logoContent: ReactNode = (
    <span
      className={[
        'kalpivoLogo',
        `kalpivoLogo--${size}`,
        `kalpivoLogo--${resolvedVariant}`,
        isIconOnly ? 'kalpivoLogo--mark' : '',
        showTagline ? 'kalpivoLogo--tagline' : '',
        className,
      ].filter(Boolean).join(' ')}
      style={{ '--kalpivo-logo-width': `${width}px` } as CSSProperties}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="kalpivoLogo__asset"
        width={width}
        height={isIconOnly ? sizeConfig.mark : undefined}
      />
      {showTagline && resolvedVariant !== 'primary' && (
        <span className="kalpivoLogo__tagline">
          Every model. Every creative. One platform.
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="kalpivoLogoLink" aria-label={ariaLabel}>
        {logoContent}
      </Link>
    );
  }

  return <span aria-label={ariaLabel} role="img">{logoContent}</span>;
};

export default KalpivoLogo;
