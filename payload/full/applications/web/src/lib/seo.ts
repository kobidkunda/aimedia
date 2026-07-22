import type { Metadata } from 'next';

import { KALPIVO_BRAND } from '@/lib/brand-config';

const LOCAL_DEVELOPMENT_URL = 'http://localhost:3000';

export const siteName = KALPIVO_BRAND.name;
export const siteDescription = KALPIVO_BRAND.description;
export const defaultOgImage = '/brand/kalpivo-og-image-1200x630.png';

export function resolveSiteUrl(
  configuredUrl = process.env.PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
): string {
  if (!configuredUrl) {
    return new URL(LOCAL_DEVELOPMENT_URL).toString();
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error('PUBLIC_APP_URL or NEXT_PUBLIC_SITE_URL must be an absolute HTTP(S) URL.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('PUBLIC_APP_URL or NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.');
  }

  return new URL(url.origin).toString();
}

export const siteUrl = resolveSiteUrl();

export interface SeoInput {
  title: string;
  description: string;
  path?: string;
  image?: string;
}

export function createMetadata({
  title,
  description,
  path = '/',
  image = defaultOgImage,
}: SeoInput): Metadata {
  const url = new URL(path, siteUrl).toString();
  const imageUrl = new URL(image, siteUrl).toString();
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName,
      title,
      description,
      url,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: `${siteName} platform preview` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [imageUrl] },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: new URL(item.path, siteUrl).toString(),
    })),
  };
}
