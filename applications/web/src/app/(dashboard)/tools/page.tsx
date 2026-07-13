import { requirePageUser } from "../../../lib/page-auth";
import { PageHeader } from "../../../components/PagePrimitives";
import ToolsClient from "./ToolsClient";

export const dynamic = "force-dynamic";

export default async function ToolsPage() {
  await requirePageUser("/tools");

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Tools"
        title="Creative tools"
        description="Lightweight utilities that prepare source media before long-running work is queued."
        analyticsId="page-tools"
      />
      <ToolsClient />
    </div>
  );
}
