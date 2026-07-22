import type { HTMLAttributes } from 'react';

import { cx } from '../utils/cx';

export type BadgeTone = 'neutral' | 'good' | 'warn' | 'bad' | 'info' | 'accent';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('ui-badge', `ui-badge--${tone}`, className)} {...rest}>
      {children}
    </span>
  );
}

export function StatusPill({ tone = 'good', children }: { tone?: BadgeTone; children: import('react').ReactNode }) {
  return (
    <span className={cx('ui-pill', `ui-pill--${tone}`)}>
      <span className="ui-pill__dot" aria-hidden="true" />
      {children}
    </span>
  );
}
