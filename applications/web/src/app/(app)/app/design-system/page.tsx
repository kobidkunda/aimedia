import React from 'react';
import { Button, Card, EmptyState, ErrorState, PermissionDenied, Skeleton } from '@iss/ui';
import { BrandMark } from '@/components/brand/BrandMark';
import { KalpivoCategoryIcon } from '@/components/brand/KalpivoCategoryIcon';

export const metadata = { title: 'Kalpivo Design System Gallery' };

const swatches = [
  ['Ocean Blue', '#2D7FF9'], ['Violet', '#7B4DFF'], ['Magenta', '#FF2D8E'],
  ['Coral', '#FF6A5C'], ['Orange', '#FF9D2E'], ['Sunshine', '#FFC93A'],
] as const;

export default function DesignSystemGalleryPage() {
  return (
    <div className="page-stack" style={{ padding: '2rem' }}>
      <header className="page-header">
        <p className="eyebrow">Kalpivo design system</p>
        <h1>Brand and component state gallery</h1>
        <p>Use this route as the first visual-regression target during the migration.</p>
      </header>

      <section className="kalpivo-brand-preview" aria-labelledby="brand-preview-title">
        <BrandMark size="lg" />
        <div>
          <p className="ui-eyebrow">Brand promise</p>
          <h2 id="brand-preview-title" className="ui-display-md">Every Model. Every Creative. One Platform.</h2>
          <p className="ui-muted">Kalpivo Navy provides authority; spectrum color communicates the journey from model input to finished media.</p>
        </div>
        <div className="kalpivo-brand-preview__palette">
          {swatches.map(([name, color]) => <div key={name} className="kalpivo-brand-preview__swatch" style={{ background: color }}>{name}</div>)}
        </div>
        <div className="kalpivo-spectrum-rule" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          {(['api','images','video','ads','voice','brand'] as const).map((category) => <KalpivoCategoryIcon key={category} category={category} size={42} />)}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Button>Application primary</Button>
          <button className="ui-btn ui-btn--lg kalpivo-cta-spectrum">Marketing spectrum CTA</button>
          <Button variant="secondary">Secondary</Button>
        </div>
      </section>

      <div style={{ display: 'grid', gap: '3rem', gridTemplateColumns: '1fr', marginTop: '2rem' }}>
        <section><h2>Empty state</h2><EmptyState title="Your first campaign starts with one product image" description="Upload a product reference to create images, video scenes and advertisements." /></section>
        <section><h2>Loading state</h2><Card><Skeleton width="40%" /><Skeleton width="80%" /><Skeleton variant="rect" height="40px" /></Card></section>
        <section><h2>Error state</h2><ErrorState title="Generation did not complete" description="No credits were charged. Retry or use the recommended fallback model." /></section>
        <section><h2>Permission state</h2><PermissionDenied title="Permission required" description="Ask a workspace admin for access to this brand or project." /></section>
      </div>
    </div>
  );
}
