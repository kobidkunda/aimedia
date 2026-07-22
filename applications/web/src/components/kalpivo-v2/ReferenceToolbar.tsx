import Link from 'next/link';
import type { PreviewScreen } from '@/data/kalpivo-v2-preview-data';

type ReferenceToolbarProps = {
  surface: string;
  screen: PreviewScreen;
};

export function ReferenceToolbar({ surface, screen }: ReferenceToolbarProps) {
  return (
    <aside className="kv2-reference-toolbar" aria-label="Template navigation controls">
      <div>
        <span>{surface} template</span>
        <strong>{screen.title}</strong>
      </div>
      <nav>
        <Link href="/design-preview">All templates</Link>
        <Link href={screen.route}>Target route</Link>
      </nav>
    </aside>
  );
}
