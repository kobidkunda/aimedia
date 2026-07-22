import prisma from "@iss/db";
import { Badge, Card, EmptyState, Table, type Column } from "@iss/ui";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";

export const dynamic = "force-dynamic";

interface AuditLogRow {
  id: string;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: string;
  createdAt: Date;
}

const columns: Column<AuditLogRow>[] = [
  { key: "action", header: "Action", render: (row) => <Badge tone="info">{row.action}</Badge> },
  { key: "actorId", header: "Actor ID", render: (row) => row.actorId },
  { key: "entityType", header: "Target Entity", render: (row) => `${row.entityType} (${row.entityId || "N/A"})` },
  { key: "metadata", header: "Metadata", render: (row) => <code style={{ fontSize: "12px", whiteSpace: "pre-wrap" }}>{row.metadata}</code> },
  { key: "createdAt", header: "Timestamp", render: (row) => row.createdAt.toLocaleString("en-US", { timeZone: "UTC" }) },
];

export default async function AdminAuditLogPage() {
  const user = await requireAdminPageUser("/admin/audit-log");

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const serializedLogs: AuditLogRow[] = logs.map((log) => ({
    id: log.id,
    actorId: log.actorId,
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId,
    metadata: JSON.stringify(log.metadata),
    createdAt: log.createdAt,
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Audit"
        title="Administrative audit logs"
        description="Review immutable admin changes with actor, entity, metadata and recovery context."
        analyticsId="page-admin-audit-log"
      />
      <Card>
        <Table
          caption="Recent administrative operations"
          columns={columns}
          rows={serializedLogs}
          rowKey={(row) => row.id}
          empty={<EmptyState title="No audit logs recorded" description="Sensitive administrative actions will be recorded here automatically." />}
        />
      </Card>
    </div>
  );
}
