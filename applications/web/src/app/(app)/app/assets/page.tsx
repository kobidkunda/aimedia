import Link from 'next/link';
import { ArrowRight, Image as ImageIcon, Search } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getAssetsForUser, type AssetListItem } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function AssetsPage() {
  const user = await requirePageUser('/app');
  const assets = await getAssetsForUser(user.id).catch(() => [] as AssetListItem[]);
  return (
    <div className="libraryPage" data-analytics-id="page-assets">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Library</span>
          <h1 className="ui-display-md">Assets</h1>
          <p className="ui-muted">Every image, video, audio and document Kalpivo has produced or ingested for your workspace.</p>
        </div>
        <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
          Generate
        </Link>
      </header>

      <div className="libraryPage__toolbar">
        <label className="libraryPage__search">
          <Search size={14} aria-hidden="true" />
          <input placeholder="Search by name, prompt, model..." aria-label="Search assets" />
        </label>
        <div className="libraryPage__filters">
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm">All types</button>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm">All projects</button>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm">Last 30 days</button>
        </div>
        <div className="ui-segmented" role="group" aria-label="Layout">
          <button type="button" className="ui-segmented__option" aria-pressed="true">Grid</button>
          <button type="button" className="ui-segmented__option" aria-pressed="false">List</button>
        </div>
      </div>

      {assets.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true">
            <ImageIcon size={28} />
          </span>
          <h2 className="ui-title">Your asset library is empty</h2>
          <p className="ui-muted">Generate or upload an image, video, voice or document to see it appear here.</p>
          <Link href="/app/create" className="ui-btn ui-btn--primary ui-btn--md">
            Open the create hub <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="libraryPage__grid libraryPage__grid--wide">
          {assets.map((asset) => (
            <li key={asset.id}>
              <Link href={`/app/assets/${asset.id}`} className="libraryPage__card ui-card">
                <div className="libraryPage__cardPreview" aria-hidden="true">
                  <ImageIcon size={24} />
                </div>
                <header>
                  <strong>{asset.kind}</strong>
                  <span className="ui-muted">{asset.kind}</span>
                </header>
                <footer>
                  <span className="ui-muted">{asset.createdAt.toLocaleDateString()}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </footer>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
