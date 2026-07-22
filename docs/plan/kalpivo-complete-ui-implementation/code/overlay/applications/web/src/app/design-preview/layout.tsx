import type { ReactNode } from 'react';
import './preview.css';

export const metadata = {
  title: 'Kalpivo UI implementation preview',
  robots: { index: false, follow: false },
};

export default function DesignPreviewLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
