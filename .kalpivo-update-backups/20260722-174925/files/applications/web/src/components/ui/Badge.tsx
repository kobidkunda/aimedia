import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose' | 'outline' | 'slate';
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className = '',
  variant = 'cyan',
  size = 'md',
  pulse = false,
  ...props
}) => (
  <span
    className={['kalpivoBadge', `kalpivoBadge--${variant}`, `kalpivoBadge--${size}`, className]
      .filter(Boolean)
      .join(' ')}
    {...props}
  >
    {pulse && <span className="kalpivoBadge__pulse" aria-hidden="true" />}
    {children}
  </span>
);

export default Badge;
