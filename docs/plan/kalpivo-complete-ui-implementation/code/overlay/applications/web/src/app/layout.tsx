import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, JetBrains_Mono, Manrope } from 'next/font/google';

import '@iss/ui/styles';
import './styles.css';
import './kalpivo-foundation.css';

import { KALPIVO_BRAND } from '@/lib/brand-config';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-inter',
});

// The approved display face is Satoshi. Manrope is the documented open-source
// production fallback until licensed Satoshi files are supplied and self-hosted.
const manrope = Manrope({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-manrope',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: {
    default: KALPIVO_BRAND.defaultTitle,
    template: `%s · ${KALPIVO_BRAND.name}`,
  },
  description: KALPIVO_BRAND.description,
  applicationName: KALPIVO_BRAND.name,
  icons: {
    icon: [
      { url: '/brand/favicon.svg', type: 'image/svg+xml' },
      { url: '/brand/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/brand/favicon-16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/brand/manifest.webmanifest',
  openGraph: {
    type: 'website',
    siteName: KALPIVO_BRAND.name,
    title: KALPIVO_BRAND.defaultTitle,
    description: KALPIVO_BRAND.description,
    images: [{ url: '/brand/kalpivo-og-image-1200x630.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: KALPIVO_BRAND.defaultTitle,
    description: KALPIVO_BRAND.description,
    images: ['/brand/kalpivo-og-image-1200x630.png'],
  },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: KALPIVO_BRAND.colors.navy },
    { media: '(prefers-color-scheme: dark)', color: '#07122F' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body className={inter.className}>{children}</body>
    </html>
  );
}
