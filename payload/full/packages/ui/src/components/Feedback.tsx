import { cx } from '../utils/cx';

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  tone?: 'accent' | 'good' | 'warn' | 'bad';
  size?: 'sm' | 'md';
}

export function Progress({ value, max = 100, label, tone = 'accent', size = 'md' }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, max === 0 ? 0 : (value / max) * 100));
  return (
    <div
      className={cx('ui-progress', `ui-progress--${size}`)}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-label={label ?? 'Progress'}
    >
      <span className={cx('ui-progress__bar', `ui-progress__bar--${tone}`)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Spinner({ size = 'md', label }: { size?: 'sm' | 'md' | 'lg'; label?: string }) {
  return (
    <span className={cx('ui-spinner', `ui-spinner--${size}`)} role="status" aria-label={label ?? 'Loading'}>
      <span className="ui-spinner__ring" aria-hidden="true" />
    </span>
  );
}

export type SkeletonVariant = 'text' | 'circle' | 'rect';

export function Skeleton({ variant = 'text', width, height, className }: {
  variant?: SkeletonVariant;
  width?: string;
  height?: string;
  className?: string;
}) {
  return (
    <span
      className={cx('ui-skeleton', `ui-skeleton--${variant}`, className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
