import prisma from "@iss/db";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";
import ModerationClient from "./ModerationClient";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage() {
  const user = await requireAdminPageUser("/admin/moderation");

  const cases = await prisma.moderationCase.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      subject: { select: { email: true } },
    },
  });

  const serializedCases = cases.map((c) => ({
    id: c.id,
    kind: c.kind,
    status: c.status,
    reason: c.reason,
    createdAt: c.createdAt.toISOString(),
    subjectEmail: c.subject?.email || null,
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Moderation"
        title="Content moderation and abuse prevention"
        description="Review flagged prompts, IP abuse events, quarantined assets and appeal outcomes."
        analyticsId="page-admin-moderation"
      />
      <ModerationClient initialCases={serializedCases} actorId={user.id} />
    </div>
  );
}
