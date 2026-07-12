import Link from 'next/link';
import type { ReactNode } from 'react';

import { EmptyState, ErrorState, PermissionDenied, Skeleton } from '@iss/ui';

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  analyticsId,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  analyticsId: string;
}) {
  return (
    <header className="page-header" data-analytics-id={analyticsId}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action ? <div className="page-header__action">{action}</div> : null}
    </header>
  );
}

export function StateGrid({ permission = true }: { permission?: boolean }) {
  return (
    <section className="state-grid" aria-label="Page states">
      <EmptyState title="Nothing here yet" description="Create the first item and this space turns into a working list." />
      <div className="state-surface" role="status" aria-label="Loading state">
        <Skeleton width="70%" />
        <Skeleton width="92%" />
        <Skeleton variant="rect" height="72px" />
      </div>
      <ErrorState title="Unable to load this view" description="Refresh the page or try again after the current request finishes." />
      {permission ? (
        <PermissionDenied title="Permission required" description="Ask a workspace owner for access to this area." />
      ) : (
        <EmptyState variant="success" title="Saved" description="Changes are available to the workspace." />
      )}
    </section>
  );
}

export function EmptyAction({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="button primary" href={href}>
      {children}
    </Link>
  );
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`;
}
