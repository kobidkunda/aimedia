import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';

import '@iss/ui/styles';
import './styles.css';

// Loads Inter weights 300–600 with the stylistic set 01 enabled and
// tabular figures available through `.ui-tabular` / `font-variant-numeric`.
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'ISS AI Media Platform',
  description:
    'One product. An entire campaign. Generate, edit, organise, collaborate and export premium AI media.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={inter.variable}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
