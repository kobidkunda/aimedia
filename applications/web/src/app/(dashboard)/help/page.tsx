import prisma from "@iss/db";
import { requirePageUser } from "../../../lib/page-auth";
import { PageHeader } from "../../../components/PagePrimitives";
import HelpClient from "./HelpClient";

export const dynamic = "force-dynamic";

export default async function HelpPage() {
  const user = await requirePageUser("/help");

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const serializedTickets = tickets.map((t) => ({
    id: t.id,
    subject: t.subject,
    body: t.body,
    status: t.status,
    priority: t.priority,
    createdAt: t.createdAt.toISOString(),
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Help"
        title="Help center"
        description="Browse runbooks, support workflows and safe recovery guidance."
        analyticsId="page-help"
      />
      <HelpClient initialTickets={serializedTickets} userId={user.id} />
    </div>
  );
}
