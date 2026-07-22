/** Organic gradient glow placed behind a hero product visual. */
export function AssetGlow({ tone = 'indigo' }: { tone?: 'indigo' | 'ruby' | 'sherbet' | 'magenta' }) {
  return (
    <div className="assetGlow" aria-hidden="true" data-tone={tone}>
      <span className="assetGlow__blob assetGlow__blob--a" />
      <span className="assetGlow__blob assetGlow__blob--b" />
      <span className="assetGlow__blob assetGlow__blob--c" />
    </div>
  );
}
