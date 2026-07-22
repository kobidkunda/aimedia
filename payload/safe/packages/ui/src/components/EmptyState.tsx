import type { ReactNode } from 'react';

import { cx } from '../utils/cx';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  variant?: 'empty' | 'error' | 'permission' | 'success';
  className?: string;
}

export function EmptyState({ title, description, icon, action, variant = 'empty', className }: EmptyStateProps) {
  return (
    <div className={cx('ui-empty', `ui-empty--${variant}`, className)} role={variant === 'error' ? 'alert' : 'status'}>
      {icon ? <div className="ui-empty__icon" aria-hidden="true">{icon}</div> : null}
      <h3 className="ui-empty__title">{title}</h3>
      {description ? <p className="ui-empty__desc">{description}</p> : null}
      {action ? <div className="ui-empty__action">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', description, action }: Omit<EmptyStateProps, 'variant'>) {
  return (
    <EmptyState
      variant="error"
      title={title}
      {...(description !== undefined ? { description } : {})}
      {...(action !== undefined ? { action } : {})}
    />
  );
}

export function PermissionDenied({ title = 'Access restricted', description, action }: Omit<EmptyStateProps, 'variant'>) {
  return (
    <EmptyState
      variant="permission"
      title={title}
      {...(description !== undefined ? { description } : {})}
      {...(action !== undefined ? { action } : {})}
    />
  );
}
