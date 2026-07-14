import { Plus, User } from 'lucide-react';
import { requirePageUser } from '@/lib/page-auth';
import { getCharactersForUser, type CharacterRow } from '@/lib/route-data';

export const dynamic = 'force-dynamic';

export default async function CharactersPage() {
  const user = await requirePageUser('/app');
  const characters = await getCharactersForUser(user.id).catch(() => [] as CharacterRow[]);
  return (
    <div className="libraryPage" data-analytics-id="page-characters">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Library</span>
          <h1 className="ui-display-md">Characters</h1>
          <p className="ui-muted">Persistent faces and personas. Reuse across videos, storyboards and voiceovers.</p>
        </div>
        <button type="button" className="ui-btn ui-btn--primary ui-btn--md">
          <Plus size={14} /> Add character
        </button>
      </header>
      {characters.length === 0 ? (
        <div className="ui-page-state">
          <span className="dashboardHome__emptyIcon" aria-hidden="true"><User size={28} /></span>
          <h2 className="ui-title">No characters yet</h2>
          <p className="ui-muted">Create a character to keep identity consistent across every shot.</p>
        </div>
      ) : (
        <ul className="libraryPage__grid libraryPage__grid--wide">
          {characters.map((c) => (
            <li key={c.id} className="libraryPage__card ui-card">
              <div className="libraryPage__cardPreview" aria-hidden="true"><User size={22} /></div>
              <header>
                <strong>{c.name}</strong>
                <span className="ui-muted">{c.role ?? 'Cast'}</span>
              </header>
              <p className="ui-muted">{c.note ?? 'No description yet'}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
