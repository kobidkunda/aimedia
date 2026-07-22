export const KALPIVO_BRAND = {
  name: 'Kalpivo',
  shortName: 'Kalpivo',
  tagline: 'Every model. Every creative. One platform.',
  description:
    'Access leading AI models through one API and create product images, videos, advertisements and branded media from one connected workspace.',
  defaultTitle: 'Kalpivo — AI Model APIs, Product Images, Videos & Ads',
  productFamilies: {
    api: 'Kalpivo API',
    studio: 'Kalpivo Studio',
    ads: 'Kalpivo Ads',
    video: 'Kalpivo Video',
    brands: 'Kalpivo Brands',
  },
  colors: {
    navy: '#0B1B4D',
    oceanBlue: '#2D7FF9',
    violet: '#7B4DFF',
    magenta: '#FF2D8E',
    coral: '#FF6A5C',
    orange: '#FF9D2E',
    sunshine: '#FFC93A',
  },
} as const;

export type KalpivoProductFamily = keyof typeof KALPIVO_BRAND.productFamilies;
