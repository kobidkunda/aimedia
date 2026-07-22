import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  breadcrumbJsonLd,
  createMetadata,
  resolveSiteUrl,
  siteDescription,
  siteName,
} from '../../applications/web/src/lib/seo';
import manifest from '../../applications/web/src/app/manifest';

describe('Kalpivo site metadata', () => {
  it('uses a local development origin when no public URL is configured', () => {
    expect(resolveSiteUrl()).toBe('http://localhost:3000/');
  });

  it('uses a valid configured public URL without preserving a path segment', () => {
    expect(resolveSiteUrl('https://kalpivo.example/preview/')).toBe('https://kalpivo.example/');
  });

  it('rejects unsupported configured URL protocols', () => {
    expect(() => resolveSiteUrl('ftp://kalpivo.example')).toThrow('PUBLIC_APP_URL');
  });

  it('builds canonical, Open Graph, Twitter, and breadcrumb URLs from the configured origin', () => {
    const metadata = createMetadata({
      title: 'Pricing',
      description: 'Compare Kalpivo plans.',
      path: '/pricing',
      image: '/brand/kalpivo-og-image-1200x630.png',
    });
    const breadcrumb = breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Pricing', path: '/pricing' },
    ]);

    expect(metadata).toMatchObject({
      title: 'Pricing',
      description: 'Compare Kalpivo plans.',
      alternates: { canonical: 'http://localhost:3000/pricing' },
      openGraph: {
        siteName,
        url: 'http://localhost:3000/pricing',
        images: [
          {
            url: 'http://localhost:3000/brand/kalpivo-og-image-1200x630.png',
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        images: ['http://localhost:3000/brand/kalpivo-og-image-1200x630.png'],
      },
    });
    expect(breadcrumb.itemListElement.map((item) => item.item)).toEqual([
      'http://localhost:3000/',
      'http://localhost:3000/pricing',
    ]);
  });

  it('publishes the Kalpivo name, description, and approved app icons in the web manifest', () => {
    expect(manifest()).toMatchObject({
      name: siteName,
      short_name: siteName,
      description: 'Every model. Every creative. One platform.',
      theme_color: '#0B1B4D',
      icons: [
        { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    });
  });

  it('sets root metadata for approved icons, social sharing, and the configured site origin', () => {
    const layout = readFileSync(
      resolve(process.cwd(), 'applications/web/src/app/layout.tsx'),
      'utf8',
    );

    expect(layout).toContain('metadataBase: new URL(siteUrl)');
    expect(layout).toContain("manifest: '/brand/manifest.webmanifest'");
    expect(layout).toContain("url: '/brand/favicon.svg'");
    expect(layout).toContain("url: '/brand/kalpivo-og-image-1200x630.png'");
    expect(layout).toContain('themeColor: KALPIVO_BRAND.colors.navy');
  });
});
