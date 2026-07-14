import { ClipJoiner } from '@/components/creation/ClipJoiner';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Smart clip joiner · ISS' };

export default function ClipJoinerPage() {
  return (
    <div data-analytics-id="page-clip-joiner">
      <ClipJoiner />
    </div>
  );
}
