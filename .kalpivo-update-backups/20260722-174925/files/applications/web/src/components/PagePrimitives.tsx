import Link from 'next/link';
import type { ReactNode } from 'react';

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
