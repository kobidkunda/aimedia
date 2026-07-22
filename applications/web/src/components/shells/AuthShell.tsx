'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { BrandMark } from '@/components/brand/BrandMark';

export interface AuthShellProps {
  children: ReactNode;
  /** Short product proof rendered on the left rail on desktop. */
  proof?: ReactNode;
  /** Heading shown above the proof list. Defaults to a calm trust statement. */
  heading?: string;
  /** Compact trust statement shown on mobile in place of the proof rail. */
  trustStatement?: string;
}

/**
 * AuthShell is a split layout used by login, signup, password recovery,
 * verification, onboarding and restricted-account screens. Calm, restrained,
 * never carries aggressive purchase pressure.
 */
export function AuthShell({
  children,
  proof,
  heading = 'Turn leading AI models into market-ready creative work.',
  trustStatement = 'AI model APIs and a connected creative studio in one Kalpivo workspace.',
}: AuthShellProps) {
  const isHidden = !proof;
  return (
    <div className="authShell">
      <aside className="authShell__proof" aria-hidden={isHidden || undefined}>
        <Link href="/" className="authShell__brand" tabIndex={isHidden ? -1 : undefined} aria-hidden={isHidden || undefined}>
          <BrandMark variant="dark" size="lg" />
        </Link>
        <h1 className="authShell__heading ui-display-md ui-inverse" aria-hidden={isHidden || undefined}>{heading}</h1>
        {proof && <div className="authShell__proofBody">{proof}</div>}
        <div className="authShell__trust">
          <span className="ui-badge ui-badge--good">
            <span className="ui-pill__dot" /> SOC 2 Type II
          </span>
          <span className="ui-badge ui-badge--info">
            <span className="ui-pill__dot" /> GDPR ready
          </span>
          <span className="ui-badge ui-badge--accent">
            <span className="ui-pill__dot" /> 99.95% uptime
          </span>
        </div>
      </aside>
      <section className="authShell__form">
        <Link href="/" className="authShell__formBrand">
          <BrandMark variant="auto" size="md" />
        </Link>
        <div className="authShell__mobileTrust">{trustStatement}</div>
        <div className="authShell__formBody">{children}</div>
      </section>
    </div>
  );
}
