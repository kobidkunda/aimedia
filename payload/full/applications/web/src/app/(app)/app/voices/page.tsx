import { Mic, Plus } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getVoicesForUser, type VoiceRow } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function VoicesPage() {
  const user = await requirePageUser('/app');
  const voices = await getVoicesForUser(user.id).catch(() => [] as VoiceRow[]);
  return (
    <div className="libraryPage" data-analytics-id="page-voices">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Library</span>
          <h1 className="ui-display-md">Voices</h1>
          <p className="ui-muted">Studio voices, accents, and pacing presets. Save the ones your team uses often.</p>
        </div>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Plus size={14} /> Add voice
        </button>
      </header>
      {voices.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><Mic size={28} /></span>
          <h2 className="ui-title">No voices saved</h2>
          <p className="ui-muted">Save a voice once you have a take you want to reuse across projects.</p>
        </div>
      ) : (
        <ul className="libraryPage__grid libraryPage__grid--wide">
          {voices.map((v) => (
            <li key={v.id} className="libraryPage__card ui-card">
              <div className="libraryPage__cardPreview" aria-hidden="true"><Mic size={22} /></div>
              <header>
                <strong>{v.name}</strong>
                <span className="ui-muted">{v.accent ?? 'Studio neutral'}</span>
              </header>
              <p className="ui-muted">{v.note ?? 'No notes yet'}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
