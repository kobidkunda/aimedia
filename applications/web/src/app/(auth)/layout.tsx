import type { ReactNode } from 'react';
import { AuthShell } from '@/components/shells/AuthShell';

const TRUST_STATEMENT =
  'AI model APIs and creative production in one workspace. SOC 2 Type II. GDPR ready.';

const HEADING = 'Every model. Every creative. One Kalpivo workspace.';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthShell heading={HEADING} trustStatement={TRUST_STATEMENT}>
      {children}
    </AuthShell>
  );
}
