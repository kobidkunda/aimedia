import { Sliders } from 'lucide-react';

export function EditorInspector() {
  return (
    <aside className="editorWorkspace__inspector" aria-label="Properties">
      <header>
        <Sliders size={16} aria-hidden="true" />
        <h2 className="ui-title">Properties</h2>
      </header>
      <p className="ui-muted">Select a clip on the timeline to edit its properties. Brand locks, colour, motion, and copy live here.</p>
    </aside>
  );
}
