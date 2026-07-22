export type KalpivoCategory = 'api' | 'images' | 'video' | 'ads' | 'voice' | 'brand';

export interface KalpivoCategoryIconProps {
  category: KalpivoCategory;
  size?: number;
  className?: string;
  label?: string;
}

const defaultLabels: Record<KalpivoCategory, string> = {
  api: 'AI model APIs',
  images: 'Product images',
  video: 'Videos',
  ads: 'Ads and campaigns',
  voice: 'Voiceovers',
  brand: 'Brand assets',
};

export function KalpivoCategoryIcon({
  category,
  size = 32,
  className,
  label = defaultLabels[category],
}: KalpivoCategoryIconProps) {
  return (
    <img
      src={`/brand/kalpivo-category-${category}.svg`}
      alt={label}
      width={size}
      height={size}
      className={className}
    />
  );
}
