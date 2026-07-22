import prisma from "@iss/db";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";
import ProvidersClient from "./ProvidersClient";

export const dynamic = "force-dynamic";

export default async function AdminProvidersPage() {
  const user = await requireAdminPageUser("/admin/providers");

  const providers = await prisma.provider.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      kind: true,
      enabled: true,
      baseUrl: true,
      encryptedApiKey: true,
    },
  });

  const serializedProviders = providers.map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    enabled: p.enabled,
    baseUrl: p.baseUrl,
    hasCredential: !!p.encryptedApiKey,
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Providers"
        title="AI integration providers"
        description="Manage base URLs, encrypted credentials, spend windows, health, circuit breakers and failover."
        analyticsId="page-admin-providers"
      />
      <ProvidersClient initialProviders={serializedProviders} actorId={user.id} />
    </div>
  );
}
