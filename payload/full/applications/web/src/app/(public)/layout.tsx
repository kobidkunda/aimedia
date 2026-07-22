import type { ReactNode } from 'react';

// Public pages own their shell through PublicShell/MarketingRenderer. The old
// layout accidentally rendered authentication chrome around every public route.
export default function PublicLayout({ children }: { children: ReactNode }) {
  return children;
}
