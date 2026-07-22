import type { ReactNode } from 'react';

export interface AssetCaptionProps {
  children: ReactNode;
  align?: 'start' | 'center' | 'end';
}

/** Small supporting caption rendered beneath a product visual. */
export function AssetCaption({ children, align = 'center' }: AssetCaptionProps) {
  return (
    <p className="assetCaption" data-align={align}>
      {children}
    </p>
  );
}
