import { requirePageUser } from '../../../../lib/page-auth';
import { PageHeader } from '../../../../components/PagePrimitives';
import BackgroundRemoveClient from './BackgroundRemoveClient';

export const dynamic = 'force-dynamic';

export default async function BackgroundRemovePage() {
  const user = await requirePageUser('/create/background-remove');

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Create"
        title="Background removal"
        description="Remove backgrounds from images automatically. Upload an image and the AI will isolate the subject."
        analyticsId="page-create-background-remove"
      />
      <BackgroundRemoveClient userId={user.id} />
    </div>
  );
}
