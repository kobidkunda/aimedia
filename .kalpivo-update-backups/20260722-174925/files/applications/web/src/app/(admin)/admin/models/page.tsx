import prisma from "@iss/db";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";
import ModelsClient from "./ModelsClient";

export const dynamic = "force-dynamic";

export default async function AdminModelsPage() {
  const user = await requireAdminPageUser("/admin/models");

  const [models, providers] = await Promise.all([
    prisma.providerModel.findMany({
      orderBy: { name: "asc" },
      include: { provider: true },
    }),
    prisma.provider.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const serializedModels = models.map((m) => {
    const config = typeof m.config === "object" && m.config !== null ? m.config as Record<string, any> : {};
    return {
      id: m.id,
      providerId: m.providerId,
      providerName: m.provider?.name || "Unknown",
      name: m.name,
      capability: m.capability,
      creditCost: m.creditCost,
      enabled: m.enabled,
      grossMarginMinor: config.grossMarginMinor,
    };
  });

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Models"
        title="Provider AI models"
        description="Specify capabilities, credit costs, request schemas, provider mapping and activation controls."
        analyticsId="page-admin-models"
      />
      <ModelsClient initialModels={serializedModels} providers={providers} actorId={user.id} />
    </div>
  );
}
