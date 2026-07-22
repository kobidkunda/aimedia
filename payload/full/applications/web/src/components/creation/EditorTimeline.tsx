export function EditorTimeline() {
  const tracks = [
    { id: 'v1', label: 'Video', clips: [{ id: 'a', from: 0, to: 6 }, { id: 'b', from: 7, to: 14 }] },
    { id: 'v2', label: 'Overlay', clips: [{ id: 'c', from: 2, to: 5 }] },
    { id: 'a1', label: 'Audio', clips: [{ id: 'd', from: 0, to: 14 }] },
    { id: 't1', label: 'Text', clips: [{ id: 'e', from: 1, to: 3 }, { id: 'f', from: 8, to: 10 }] },
  ];
  return (
    <section className="editorWorkspace__timeline" aria-label="Timeline">
      <div className="editorWorkspace__timelineRuler">
        {Array.from({ length: 15 }).map((_, i) => (
          <span key={i} className="ui-muted">{i}s</span>
        ))}
      </div>
      {tracks.map((t) => (
        <div key={t.id} className="editorWorkspace__track">
          <span className="editorWorkspace__trackLabel">{t.label}</span>
          <div className="editorWorkspace__trackLane">
            {t.clips.map((c) => (
              <span
                key={c.id}
                className="editorWorkspace__clip"
                style={{ left: `${(c.from / 15) * 100}%`, width: `${((c.to - c.from) / 15) * 100}%` }}
                aria-label={`${t.label} clip from ${c.from} to ${c.to}`}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
