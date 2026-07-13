import prisma from "@iss/db";
import { requirePageUser } from "../../../lib/page-auth";
import { PageHeader } from "../../../components/PagePrimitives";
import BrandKitsClient from "./BrandKitsClient";

export const dynamic = "force-dynamic";

export default async function BrandKitsPage() {
  const user = await requirePageUser("/brand-kits");

  const kits = await prisma.brandKit.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const serializedKits = kits.map((k) => ({
    id: k.id,
    name: k.name,
    primaryColor: k.primaryColor,
    secondaryColor: k.secondaryColor,
    fontFamily: k.fontFamily,
    createdAt: k.createdAt.toISOString(),
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Brand"
        title="Brand kits"
        description="Maintain logos, color systems, product references and generation defaults."
        analyticsId="page-brand-kits"
      />
      <BrandKitsClient initialKits={serializedKits} userId={user.id} />
    </div>
  );
}
