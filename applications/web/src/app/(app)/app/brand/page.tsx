import Link from 'next/link';
import { ArrowRight, PaintBucket, ShieldCheck, Type, Volume2 } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getBrandKitForUser, type BrandKit } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function BrandPage() {
  const user = await requirePageUser('/app');
  const kit = await getBrandKitForUser(user.id).catch(() => null as BrandKit | null);
  return (
    <div className="libraryPage" data-analytics-id="page-brand">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Brand</span>
          <h1 className="ui-display-md">Brand kit</h1>
          <p className="ui-muted">Logos, colors, fonts, voice, claims and restrictions that travel with every generation.</p>
        </div>
        <Link href="/app/settings" className="ui-btn ui-btn--primary ui-btn--md">
          Edit brand kit
        </Link>
      </header>

      {kit ? (
        <section className="brandKit">
          <div className="brandKit__completion">
            <strong className="ui-numeric">{kit.completeness}%</strong>
            <span className="ui-muted">Complete</span>
            <div className="ui-progress"><span className="ui-progress__bar" style={{ width: `${kit.completeness}%` }} /></div>
          </div>
          <div className="brandKit__grid">
            <BrandSection icon={<PaintBucket size={20} />} title="Logos" items={kit.logos} />
            <BrandSection icon={<ShieldCheck size={20} />} title="Colors" items={kit.colors} />
            <BrandSection icon={<Type size={20} />} title="Fonts" items={kit.fonts} />
            <BrandSection icon={<Volume2 size={20} />} title="Voice" items={kit.voice} />
          </div>
        </section>
      ) : (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><PaintBucket size={28} /></span>
          <h2 className="ui-title">No brand kit yet</h2>
          <p className="ui-muted">Add logos, colors, fonts, voice and approved claims so every generation carries your brand.</p>
          <Link href="/app/settings" className="ui-btn ui-btn--primary ui-btn--md">
            Create brand kit <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

function BrandSection({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <article className="ui-card">
      <header>
        <span className="dashboardHome__emptyIcon" aria-hidden="true">{icon}</span>
        <h3 className="ui-title">{title}</h3>
      </header>
      <ul className="brandKit__list">
        {items.length === 0 ? (
          <li className="ui-muted">No items yet</li>
        ) : (
          items.map((it) => <li key={it}>{it}</li>)
        )}
      </ul>
    </article>
  );
}
