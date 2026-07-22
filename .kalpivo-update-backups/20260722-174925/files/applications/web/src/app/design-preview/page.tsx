import Link from 'next/link';
import { SCREEN_REGISTRY } from '@/data/kalpivo-v2-preview-data';

export default function PreviewIndexPage() {
  return (
    <main className="kv2-preview-index">
      <header><span>Kalpivo design implementation</span><h1>30 verified route templates</h1><p>Use these preview routes to validate the visual system before integrating it with production data and actions.</p></header>
      {Object.entries(SCREEN_REGISTRY).map(([surface, screens]) => (
        <section key={surface}><h2>{surface}</h2><div>{Object.values(screens).map((screen) => <Link key={screen.key} href={`/design-preview/${surface}/${screen.key}`}><strong>{screen.title}</strong><span>{screen.route}</span></Link>)}</div></section>
      ))}
    </main>
  );
}
