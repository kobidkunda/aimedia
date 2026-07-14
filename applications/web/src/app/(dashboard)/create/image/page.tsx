import { requirePageUser } from '../../../../lib/page-auth';
import { PageHeader } from '../../../../components/PagePrimitives';
import ImageGenerationClient from './ImageGenerationClient';

export const dynamic = 'force-dynamic';

export default async function ImageGenerationPage() {
  const user = await requirePageUser('/create/image');

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Create"
        title="Image generation"
        description="Generate images from text prompts using the mock AI provider. Results are persisted to your asset library."
        analyticsId="page-create-image"
      />
      <ImageGenerationClient userId={user.id} />
    </div>
  );
}
