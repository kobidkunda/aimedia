import Link from "next/link";
import { CircleDollarSign, Coins, RefreshCcw, Tag, Users } from "lucide-react";

import prisma from "@iss/db";
import { BarChart, Card, StatusPill } from "@iss/ui";
import { PageHeader } from "../../../components/PagePrimitives";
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
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0 }}>Quick actions</h2>
            <p className="ui-muted" style={{ margin: "4px 0 0 0", fontSize: "var(--font-size-xs)" }}>
              Common administrative tasks. Every change is captured in the audit log.
            </p>
          </div>
        </div>
        <div className="adminPage__quickActions" style={{ marginTop: "var(--space-3)" }}>
          <QuickAction href="/admin/credits" icon={<Coins size={18} aria-hidden="true" />} title="Add credits to a user" hint="Grant, refund, or adjust the credit balance of any account." />
          <QuickAction href="/admin/users" icon={<Users size={18} aria-hidden="true" />} title="Manage users" hint="Search accounts, change roles, or revoke access." />
          <QuickAction href="/admin/plans" icon={<Tag size={18} aria-hidden="true" />} title="Edit plans" hint="Update plan pricing, credit grants, and feature lists." />
          <QuickAction href="/admin/subscriptions" icon={<RefreshCcw size={18} aria-hidden="true" />} title="Adjust subscriptions" hint="Change plan, status, or cancellation state for any subscription." />
          <QuickAction href="/admin/payments" icon={<CircleDollarSign size={18} aria-hidden="true" />} title="Review payments" hint="Inspect captured charges, refunds, and gateway status." />
        </div>
      </Card>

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

function QuickAction({ href, icon, title, hint }: { href: string; icon: React.ReactNode; title: string; hint: string }) {
  return (
    <Link
      href={href}
      className="adminPage__quickAction"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        padding: "12px 14px",
        border: "1px solid var(--hairline)",
        borderRadius: "var(--radius-md)",
        background: "var(--canvas-soft)",
        textDecoration: "none",
        color: "inherit",
        transition: "background 120ms ease, border-color 120ms ease",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          flex: "0 0 auto",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "32px",
          height: "32px",
          borderRadius: "50%",
          background: "var(--primary-soft, rgba(83, 58, 253, 0.12))",
          color: "var(--primary, #533afd)",
        }}
      >
        {icon}
      </span>
      <span style={{ display: "grid", gap: "2px" }}>
        <strong style={{ fontSize: "var(--font-size-sm)" }}>{title}</strong>
        <span className="ui-muted" style={{ fontSize: "var(--font-size-xs)" }}>{hint}</span>
      </span>
    </Link>
  );
}
