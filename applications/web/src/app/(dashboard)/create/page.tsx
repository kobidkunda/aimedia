import Link from 'next/link';
import { Card } from '@iss/ui';
import { Sparkles, Eraser, ShieldAlert } from 'lucide-react';
import { requirePageUser } from '../../../lib/page-auth';
import { PageHeader } from '../../../components/PagePrimitives';

export const dynamic = 'force-dynamic';

export default async function CreatePage() {
  await requirePageUser('/create');

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Create"
        title="AI Creation Studio"
        description="Select an AI capability to start generating, editing, or transforming media assets."
        analyticsId="page-create-studio"
      />
      <div className="grid three" style={{ gap: '2rem' }}>
        <Card style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Sparkles size={24} style={{ color: 'var(--color-primary-fg)' }} />
            <h2 style={{ margin: 0 }}>Image Generation</h2>
          </div>
          <p style={{ color: 'var(--color-fg-muted)', fontSize: '0.9rem', flexGrow: 1 }}>
            Generate custom images from text prompts using the mock AI provider. Supports aspect ratios, counts, and styles.
          </p>
          <Link href="/create/image" className="button primary" style={{ textAlign: 'center', textDecoration: 'none' }}>
            Open generator
          </Link>
        </Card>

        <Card style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Eraser size={24} style={{ color: 'var(--color-info-fg)' }} />
            <h2 style={{ margin: 0 }}>Background Removal</h2>
          </div>
          <p style={{ color: 'var(--color-fg-muted)', fontSize: '0.9rem', flexGrow: 1 }}>
            Isolate the subject of any uploaded image. Automatically cuts out backgrounds to create clean transparent PNGs.
          </p>
          <Link href="/create/background-remove" className="button primary" style={{ textAlign: 'center', textDecoration: 'none' }}>
            Remove background
          </Link>
        </Card>

        <Card style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ShieldAlert size={24} style={{ color: 'var(--color-warn-fg)' }} />
            <h2 style={{ margin: 0 }}>Watermark Removal</h2>
          </div>
          <p style={{ color: 'var(--color-fg-muted)', fontSize: '0.9rem', flexGrow: 1 }}>
            Remove visible watermarks and logo overlays safely from images, backed by immutable rights ownership attestation.
          </p>
          <Link href="/create/watermark-remove" className="button primary" style={{ textAlign: 'center', textDecoration: 'none' }}>
            Remove watermark
          </Link>
        </Card>
      </div>
    </div>
  );
}
