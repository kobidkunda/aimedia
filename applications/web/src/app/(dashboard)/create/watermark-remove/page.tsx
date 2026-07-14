import { requirePageUser } from '../../../../lib/page-auth';
import { PageHeader } from '../../../../components/PagePrimitives';
import WatermarkRemoveClient from './WatermarkRemoveClient';

export const dynamic = 'force-dynamic';

export default async function WatermarkRemovePage() {
  const user = await requirePageUser('/create/watermark-remove');

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Create"
        title="Watermark removal"
        description="Clean watermarks and overlays from images with permission/ownership attestation recorded to the immutable ledger."
        analyticsId="page-create-watermark-remove"
      />
      <WatermarkRemoveClient userId={user.id} />
    </div>
  );
}
