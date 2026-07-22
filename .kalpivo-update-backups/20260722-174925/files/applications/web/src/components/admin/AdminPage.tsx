import type { ReactNode } from 'react';
import { EmptyState } from '@iss/ui';

export interface AdminPageProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children?: ReactNode;
  empty?: { title: string; description: string };
}

export function AdminPage({ title, subtitle, eyebrow, actions, children, empty }: AdminPageProps) {
  return (
    <div className="adminPage" data-analytics-id="admin-page">
      <header className="adminPage__head">
        <div>
          {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
          <h1 className="ui-display-md">{title}</h1>
          {subtitle && <p className="ui-muted">{subtitle}</p>}
        </div>
        {actions && <div className="adminPage__actions">{actions}</div>}
      </header>
      {children ?? (
        empty && <EmptyState title={empty.title} description={empty.description} />
      )}
    </div>
  );
}
