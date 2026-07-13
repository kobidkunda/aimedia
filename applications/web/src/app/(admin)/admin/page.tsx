import prisma from "@iss/db";
import { BarChart, Card, StatusPill } from "@iss/ui";
import { PageHeader, StateGrid } from "../../../components/PagePrimitives";
import { requireAdminPageUser } from "../../../lib/page-auth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requireAdminPageUser("/admin");
  const [paymentsSum, activeJobs, providersCount, jobsByStatus, jobsByType] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { amountMinor: true },
      where: { status: "SUCCEEDED" },
    }),
    prisma.job.count({
      where: { status: { in: ["QUEUED", "RUNNING"] } },
    }),
    prisma.provider.count({
      where: { enabled: true },
    }),
    prisma.job.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.job.groupBy({
      by: ["type"],
      _count: { id: true },
    }),
  ]);

  const totalRev = ((paymentsSum._sum.amountMinor ?? 0) / 100).toFixed(2);
  const totalJobsCount = jobsByStatus.reduce((acc, curr) => acc + curr._count.id, 0);

  const chartData = jobsByType.length ? jobsByType.map((item) => ({
    label: item.type,
    value: totalJobsCount > 0 ? Math.round((item._count.id / totalJobsCount) * 100) : 0,
    tone: "info" as const,
  })) : [
    { label: "Image Generation", value: 0, tone: "info" as const },
    { label: "Media Processing", value: 0, tone: "accent" as const },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Admin"
        title="Operations console"
        description="Monitor user activity, revenue, provider health, moderation load and incident recovery."
        analyticsId="page-admin-overview"
      />
      <div className="metrics">
        <Metric label="ARR (Real Revenue)" value={`$\${totalRev}`} detail="Paid invoices and direct payments" />
        <Metric label="Active Queues" value={`\${activeJobs} jobs`} detail="Active or queued in BullMQ" />
        <Metric label="Active Providers" value={`\${providersCount} enabled`} detail="AI interfaces active" />
      </div>
      <div className="grid two">
        <Card>
          <h2>Job distribution</h2>
          <BarChart caption="Distribution of job executions" data={chartData} unit="%" />
        </Card>
        <Card>
          <h2>Safety status</h2>
          <div className="page-list">
            <StatusPill tone="good">Audit logging active</StatusPill>
            <StatusPill tone="info">Database connected</StatusPill>
            <StatusPill tone={activeJobs > 10 ? "warn" : "good"}>
              {activeJobs > 10 ? "High queue pressure" : "Queue pressure normal"}
            </StatusPill>
          </div>
        </Card>
      </div>
      <StateGrid permission={false} />
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}