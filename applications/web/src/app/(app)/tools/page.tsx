import Link from 'next/link';
import { ArrowRight, Wand2 } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getToolsForUser, type ToolSummary } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

const QUICK_TOOLS: Array<{ id: string; label: string; description: string; href: string }> = [
  { id: 'remove-background', label: 'Remove background', description: 'Transparent PNG in seconds.', href: '/app/create/image' },
  { id: 'upscale', label: 'Upscale an image', description: 'Up to 4x without losing detail.', href: '/app/create/image' },
  { id: 'add-watermark', label: 'Add brand watermark', description: 'Apply brand lock to every export.', href: '/app/brand' },
];

export default async function ToolsPage() {
  const user = await requirePageUser('/app');
  const tools = await getToolsForUser(user.id).catch(() => [] as ToolSummary[]);
  return (
    <div className="libraryPage" data-analytics-id="page-tools">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Tools</span>
          <h1 className="ui-display-md">Quick tools</h1>
          <p className="ui-muted">One-shot utilities for fast turnarounds. All tools respect your brand and credit balance.</p>
        </div>
      </header>
      <section>
        <h2 className="ui-title">Quick actions</h2>
        <ul className="libraryPage__grid">
          {QUICK_TOOLS.map((t) => (
            <li key={t.id}>
              <Link href={t.href} className="libraryPage__card ui-card">
                <div className="libraryPage__cardPreview" aria-hidden="true"><Wand2 size={20} /></div>
                <header>
                  <strong>{t.label}</strong>
                  <span className="ui-muted">{t.description}</span>
                </header>
                <footer>
                  <span className="ui-muted">Open tool</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </footer>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {tools.length > 0 && (
        <section>
          <h2 className="ui-title">Workspace tools</h2>
          <ul className="libraryPage__grid libraryPage__grid--wide">
            {tools.map((t) => (
              <li key={t.id}>
                <Link href={t.href} className="libraryPage__card ui-card">
                  <div className="libraryPage__cardPreview" aria-hidden="true"><Wand2 size={20} /></div>
                  <header>
                    <strong>{t.name}</strong>
                    <span className="ui-muted">{t.category}</span>
                  </header>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
