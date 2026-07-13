import prisma from "@iss/db";
import { Badge, Card, EmptyState, Table, type Column } from "@iss/ui";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";

export const dynamic = "force-dynamic";

interface PlanRow {
  id: string;
  code: string;
  name: string;
  monthlyCredits: number;
  priceMinor: number;
  annualCredits: number;
  annualPriceMinor: number;
  currency: string;
  active: boolean;
}

const columns: Column<PlanRow>[] = [
  { key: "name", header: "Plan Name", render: (row) => <strong>{row.name}</strong> },
  { key: "code", header: "Code", render: (row) => <Badge tone="info">{row.code}</Badge> },
  { key: "monthlyCredits", header: "Monthly Credits", render: (row) => row.monthlyCredits.toLocaleString(), align: "end" },
  { key: "monthlyPrice", header: "Monthly Price", render: (row) => `${row.currency} ${(row.priceMinor / 100).toFixed(2)}`, align: "end" },
  { key: "annualCredits", header: "Annual Credits", render: (row) => row.annualCredits.toLocaleString(), align: "end" },
  { key: "annualPrice", header: "Annual Price", render: (row) => `${row.currency} ${(row.annualPriceMinor / 100).toFixed(2)}`, align: "end" },
  { key: "status", header: "Status", render: (row) => <Badge tone={row.active ? "good" : "neutral"}>{row.active ? "Active" : "Archived"}</Badge> },
];

export default async function AdminPricingPage() {
  const user = await requireAdminPageUser("/admin/pricing");

  const plans = await prisma.subscriptionPlan.findMany({
    orderBy: { position: "asc" },
  });

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Pricing"
        title="Pricing rules and credit packages"
        description="Update subscription margins, grants, welcome incentives and promotional plans with audited changes."
        analyticsId="page-admin-pricing"
      />
      <Card>
        <Table
          caption="Configured billing plans"
          columns={columns}
          rows={plans}
          rowKey={(row) => row.id}
          empty={<EmptyState title="No subscription plans found" description="Subscription plans are managed via seed files or billing operations." />}
        />
      </Card>
    </div>
  );
}
