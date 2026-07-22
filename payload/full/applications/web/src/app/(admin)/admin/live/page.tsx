import prisma from "@iss/db";
import { requireAdminPageUser } from "../../../../lib/page-auth";
import { PageHeader } from "../../../../components/PagePrimitives";
import LiveOpsClient from "./LiveOpsClient";

export const dynamic = "force-dynamic";

export default async function AdminLivePage() {
  const user = await requireAdminPageUser("/admin/live");

  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      project: {
        include: {
          owner: { select: { email: true } },
        },
      },
    },
  });

  const serializedJobs = jobs.map((job) => ({
    id: job.id,
    projectId: job.projectId,
    projectName: job.project.name,
    ownerEmail: job.project.owner.email,
    type: job.type,
    status: job.status,
    modelId: job.modelId,
    costCredits: job.costCredits,
    attempts: job.attempts,
    error: job.error,
    createdAt: job.createdAt.toISOString(),
  }));

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Live ops"
        title="Live operations"
        description="Inspect queue pressure, active users, worker health and recovery actions."
        analyticsId="page-admin-live"
      />
      <LiveOpsClient initialJobs={serializedJobs} actorId={user.id} />
    </div>
  );
}
