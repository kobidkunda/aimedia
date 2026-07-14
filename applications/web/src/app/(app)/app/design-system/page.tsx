import React from 'react';
import { EmptyState, ErrorState, PermissionDenied, Skeleton } from '@iss/ui';

export const metadata = { title: 'Design System Gallery · ISS' };

export default function DesignSystemGalleryPage() {
  return (
    <div className="page-stack" style={{ padding: '2rem' }}>
      <header className="page-header">
        <p className="eyebrow">Design System</p>
        <h1>State Gallery</h1>
        <p>A reference area for component states, empty views and loaders outside of operational paths.</p>
      </header>

      <div style={{ display: 'grid', gap: '3rem', gridTemplateColumns: '1fr', marginTop: '2rem' }}>
        <section>
          <h2 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-hairline)', paddingBottom: '0.5rem' }}>Empty States</h2>
          <EmptyState title="Nothing here yet" description="Create the first item and this space turns into a working list." />
        </section>

        <section>
          <h2 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-hairline)', paddingBottom: '0.5rem' }}>Loading States</h2>
          <div className="state-surface" role="status" aria-label="Loading state" style={{ padding: '1.5rem', background: 'var(--color-bg-soft)', borderRadius: '8px', border: '1px solid var(--color-hairline)' }}>
            <Skeleton width="40%" />
            <Skeleton width="80%" />
            <Skeleton variant="rect" height="40px" />
          </div>
        </section>

        <section>
          <h2 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-hairline)', paddingBottom: '0.5rem' }}>Error States</h2>
          <ErrorState title="Unable to load this view" description="Refresh the page or try again after the current request finishes." />
        </section>

        <section>
          <h2 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-hairline)', paddingBottom: '0.5rem' }}>Permission States</h2>
          <PermissionDenied title="Permission required" description="Ask a workspace admin or owner for access to this area." />
        </section>
      </div>
    </div>
  );
}
