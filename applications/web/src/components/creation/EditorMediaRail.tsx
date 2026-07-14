import type { ProjectDetail } from '@/lib/route-data';
import { Files, ImageIcon, Mic, Type, Wand2 } from 'lucide-react';

const RAIL_TABS = [
  { id: 'assets', label: 'Assets', icon: Files },
  { id: 'scenes', label: 'Scenes', icon: Wand2 },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'audio', label: 'Audio', icon: Mic },
  { id: 'brand', label: 'Brand', icon: ImageIcon },
  { id: 'ai', label: 'AI tools', icon: Wand2 },
] as const;

export function EditorMediaRail({ assets }: { assets: ProjectDetail['recentAssets'] }) {
  return (
    <aside className="editorWorkspace__rail" aria-label="Media rail">
      <nav className="editorWorkspace__railTabs">
        {RAIL_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" className="editorWorkspace__railTab" title={t.label}>
              <Icon size={16} aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
      <ul className="editorWorkspace__railList">
        {assets.length === 0 ? (
          <li className="ui-muted">No assets yet. Generate or upload to see them here.</li>
        ) : (
          assets.map((a) => (
            <li key={a.id} className="editorWorkspace__railItem">
              <div className="ui-media-tile__placeholder" aria-hidden="true">
                <ImageIcon size={20} />
              </div>
              <div>
                <strong>{a.kind}</strong>
                <span className="ui-muted">{(a.bytes / 1024).toFixed(1)} KB · {a.mimeType}</span>
              </div>
            </li>
          ))
        )}
      </ul>
    </aside>
  );
}
