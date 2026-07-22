import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { notFound } from 'next/navigation';

import { requirePageUser } from '@/lib/page-auth';
import { getJobForUser } from '@/lib/route-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Job detail · Kalpivo' };

function statusTone(status: string): string {
  if (status === 'SUCCEEDED') return 'good';
  if (status === 'FAILED') return 'bad';
  if (status === 'RUNNING') return 'processing';
  return 'neutral';
}

function outputUrls(output: unknown): string[] {
  if (!output || typeof output !== 'object') return [];
  const urls = (output as { outputUrls?: unknown }).outputUrls;
  return Array.isArray(urls) ? urls.filter((value): value is string => typeof value === 'string') : [];
}

function routingBanner(job: { routingMode?: string; routingStatus?: string | null }): { tone: 'info' | 'warn'; label: string } | null {
  if (job.routingStatus === 'AWAITING_HUMAN') {
    return { tone: 'warn', label: 'This scene was routed directly to a human operator and is awaiting their deliverable.' };
  }
  if (job.routingStatus === 'PENDING_HUMAN_REVIEW') {
    return { tone: 'info', label: 'AI finished this scene. A human operator is reviewing the output before it is finalized.' };
  }
  if (job.routingMode && job.routingMode !== 'AI_ONLY' && !job.routingStatus) {
    return { tone: 'info', label: 'This scene uses a hybrid human routing mode.' };
  }
  return null;
}

export default async function JobDetailPage({ params }: { params: Promise<{ jobId: string }> }) {
  const user = await requirePageUser('/app/jobs');
  const { jobId } = await params;
  const job = await getJobForUser(user.id, jobId);
  if (!job) notFound();
  const urls = outputUrls(job.output);

  return (
    <div className="libraryPage" data-analytics-id="page-job-detail">
      <header className="libraryPage__head">
        <div>
          <Link href="/app/jobs" className="ui-btn ui-btn--link ui-btn--sm">
            <ArrowLeft size={14} /> Job history
          </Link>
          <span className="ui-eyebrow">Generation job</span>
          <h1 className="ui-display-md">{job.projectName ?? `Job ${job.id.slice(0, 8)}`}</h1>
          <p className="ui-muted">{job.type} · {job.createdAt.toLocaleString()}</p>
        </div>
        <span className={`ui-badge ui-badge--${statusTone(job.status)}`}>
          <span className="ui-pill__dot" /> {job.status}
        </span>
      </header>

      {(() => {
        const banner = routingBanner(job);
        if (!banner) return null;
        return (
          <div className={`ui-callout ui-callout--${banner.tone === 'warn' ? 'warn' : 'info'}`} role="status">
            {banner.label}
          </div>
        );
      })()}

      <div className="ui-card" style={{ padding: '24px', display: 'grid', gap: '20px' }}>
        <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', margin: 0 }}>
          <div><dt className="ui-muted">Job ID</dt><dd style={{ margin: '4px 0 0', fontFeatureSettings: '"tnum"' }}>{job.id}</dd></div>
          <div><dt className="ui-muted">Model</dt><dd style={{ margin: '4px 0 0' }}>{job.modelId ?? 'Recommended'}</dd></div>
          <div><dt className="ui-muted">Credits</dt><dd style={{ margin: '4px 0 0', fontFeatureSettings: '"tnum"' }}>{job.costCredits}</dd></div>
          <div><dt className="ui-muted">Attempts</dt><dd style={{ margin: '4px 0 0', fontFeatureSettings: '"tnum"' }}>{job.attempts}</dd></div>
        </dl>

        {job.prompt ? (
          <section>
            <h2 className="ui-title">Prompt</h2>
            <p className="ui-muted" style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{job.prompt}</p>
          </section>
        ) : null}

        {job.error ? (
          <section className="ui-page-state ui-page-state--error" role="alert">
            <h2 className="ui-title">Generation failed</h2>
            <p className="ui-muted">{job.error}</p>
          </section>
        ) : null}

        {urls.length > 0 ? (
          <section>
            <h2 className="ui-title">Outputs</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
              {urls.map((url, index) => (
                <a key={url} href={url} target="_blank" rel="noreferrer" className="ui-btn ui-btn--secondary ui-btn--sm">
                  Open output {index + 1} <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
