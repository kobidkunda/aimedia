import Link from 'next/link';
import { Cloud, Download, Send } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getExportsForUser, type ExportRow } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function ExportsPage() {
  const user = await requirePageUser('/app');
  const exports = await getExportsForUser(user.id).catch(() => [] as ExportRow[]);
  return (
    <div className="libraryPage" data-analytics-id="page-exports">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Exports</span>
          <h1 className="ui-display-md">Export center</h1>
          <p className="ui-muted">Download finished renders, send to channel partners, or schedule a re-export.</p>
        </div>
        <Link href="/app/assets" className="ui-btn ui-btn--primary ui-btn--md">
          Browse assets
        </Link>
      </header>

      {exports.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Cloud size={28} /></span>
          <h2 className="ui-title">No exports yet</h2>
          <p className="ui-muted">Exports appear here once a generation has finished and been packaged.</p>
        </div>
      ) : (
        <ul className="libraryPage__grid libraryPage__grid--wide">
          {exports.map((e) => (
            <li key={e.id}>
              <article className="ui-card">
                <header>
                  <strong>{e.name}</strong>
                  <span className="ui-badge ui-badge--good">{e.status}</span>
                </header>
                <p className="ui-muted">{e.format} · {e.size}</p>
                <footer>
                  <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm">
                    <Download size={14} /> Download
                  </button>
                  <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm">
                    <Send size={14} /> Send to channel
                  </button>
                </footer>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
