import { requirePageUser } from "../../../lib/page-auth";
import { PageHeader } from "../../../components/PagePrimitives";
import CreateStudioClient from "./CreateStudioClient";

export const dynamic = "force-dynamic";

export default async function CreatePage() {
  const user = await requirePageUser("/create");

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Create"
        title="AI Creation Studio"
        description="Select a model, enter your creative prompt, and monitor mock text, image, or video generations."
        analyticsId="page-create-studio"
      />
      <CreateStudioClient userId={user.id} />
    </div>
  );
}