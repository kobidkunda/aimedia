import Link from 'next/link';
import { SCREEN_REGISTRY } from '@/data/kalpivo-v2-preview-data';

export default function PreviewIndexPage() {
  return (
    <main className="kv2-preview-index">
      <header>
        <span>Kalpivo design implementation</span>
        <h1>30 verified route templates</h1>
        <p>
          Review the coded visual system before connecting production data, permissions, mutations,
          billing actions, provider operations, or unverified commercial claims.
        </p>
      </header>

      {Object.entries(SCREEN_REGISTRY).map(([surface, screens]) => (
        <section key={surface}>
          <div className="kv2-preview-index__heading">
            <h2>{surface}</h2>
            <small>{Object.keys(screens).length} templates</small>
          </div>
          <div className="kv2-preview-index__grid">
            {Object.values(screens).map((screen) => (
              <article className="kv2-preview-index__card" key={screen.key}>
                {screen.heroAsset ? (
                  <img src={screen.heroAsset} alt="" />
                ) : (
                  <div className="kv2-preview-index__placeholder" aria-hidden="true" />
                )}
                <div>
                  <strong>{screen.title}</strong>
                  <span>{screen.route}</span>
                </div>
                <div className="kv2-preview-index__actions">
                  <Link href={`/design-preview/${surface}/${screen.key}`}>Open coded template</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
