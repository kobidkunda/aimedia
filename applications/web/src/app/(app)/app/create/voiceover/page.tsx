import { VoiceoverStudio } from '@/components/creation/VoiceoverStudio';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Voiceover studio · Kalpivo' };

export default function VoiceoverStudioPage() {
  return (
    <div data-analytics-id="page-voiceover">
      <VoiceoverStudio />
    </div>
  );
}
