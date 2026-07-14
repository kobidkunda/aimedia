import Link from 'next/link';
import { ArrowRight, Film } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Video studio · ISS' };

const MODES = [
  { id: 'text-to-video', title: 'Text to video', description: 'Describe a clip. Get a short, brand-safe render.' },
  { id: 'image-to-video', title: 'Image to video', description: 'Bring a still to life with subtle motion.' },
  { id: 'first-last-frame', title: 'First / last frame', description: 'Set start and end frames; ISS interpolates the motion.' },
  { id: 'reference-video', title: 'Reference video', description: 'Use a reference cut for style, pacing, and mood.' },
  { id: 'product-video', title: 'Product video', description: 'Hero shot, lifestyle cut, or ad bumpers.' },
];

export default function VideoStudioPage() {
  return (
    <div className="libraryPage" data-analytics-id="page-video-studio">
      <header className="libraryPage__head">
        <div>
          <span className="ui-eyebrow">Video</span>
          <h1 className="ui-display-md">Video studio</h1>
          <p className="ui-muted">Pick a generation mode. Beginner and pro modes available per mode.</p>
        </div>
      </header>
      <ul className="libraryPage__grid libraryPage__grid--wide">
        {MODES.map((m) => (
          <li key={m.id}>
            <article className="ui-card">
              <div className="libraryPage__cardPreview" aria-hidden="true"><Film size={22} /></div>
              <header>
                <strong>{m.title}</strong>
                <p className="ui-muted">{m.description}</p>
              </header>
              <footer>
                <Link href={`/app/create/video?mode=${m.id}`} className="ui-btn ui-btn--secondary ui-btn--sm">
                  Open <ArrowRight size={14} />
                </Link>
              </footer>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
