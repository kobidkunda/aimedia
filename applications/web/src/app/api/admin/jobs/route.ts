import { NextResponse } from "next/server";
import prisma from "@iss/db";
import { actorIdFrom, resolveAdminUser } from "../../../../lib/api-auth";

function requiredString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function GET(request: Request) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;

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
      updatedAt: job.updatedAt.toISOString(),
    }));

    return NextResponse.json({ jobs: serializedJobs });
  } catch (error) {
    console.error("admin_jobs_load_failed", { error });
    return NextResponse.json({ error: "Unable to load jobs." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const actorId = requiredString(body.actorId);
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const id = requiredString(body.id);
    const status = requiredString(body.status);

    if (!id || !status) {
      return NextResponse.json({ error: "Id and Status are required." }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const uJob = await tx.job.update({
        where: { id },
        data: {
          status: status as any,
          finishedAt: status === "CANCELLED" ? new Date() : null,
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin, actorId),
          action: "job.status_override",
          entityType: "Job",
          entityId: id,
          metadata: { status },
        },
      });

      return uJob;
    });

    return NextResponse.json({ job: updated });
  } catch (error) {
    console.error("admin_job_update_failed", { error });
    return NextResponse.json({ error: "Unable to update job status." }, { status: 500 });
  }
}
