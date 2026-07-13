import { requirePageUser } from "../../../lib/page-auth";
import { PageHeader } from "../../../components/PagePrimitives";
import SettingsClient from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requirePageUser("/settings");

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Settings"
        title="Workspace settings"
        description="Configure profile, workspace roles, security preferences and notification routing."
        analyticsId="page-settings"
      />
      <SettingsClient userId={user.id} initialName={user.name} initialEmail={user.email} />
    </div>
  );
}
