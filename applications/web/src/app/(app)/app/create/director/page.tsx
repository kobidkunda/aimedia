import { LongVideoDirector } from '@/components/creation/LongVideoDirector';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Long-video director · Kalpivo' };

export default function LongVideoDirectorPage() {
  return (
    <div data-analytics-id="page-long-video-director">
      <LongVideoDirector />
    </div>
  );
}
