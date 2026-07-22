import type { MetadataRoute } from 'next';

import { KALPIVO_BRAND } from '@/lib/brand-config';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: KALPIVO_BRAND.name,
    short_name: KALPIVO_BRAND.shortName,
    description: KALPIVO_BRAND.tagline,
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: KALPIVO_BRAND.colors.navy,
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
