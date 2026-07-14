import type { ReactNode } from 'react';
import { AuthShell } from '@/components/shells/AuthShell';

const TRUST_STATEMENT =
  'Trusted by ambitious ecommerce, agency and creator teams. SOC 2 Type II. GDPR ready.';

const HEADING = 'A premium creative operating system for AI media teams.';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthShell heading={HEADING} trustStatement={TRUST_STATEMENT}>
      {children}
    </AuthShell>
  );
}
