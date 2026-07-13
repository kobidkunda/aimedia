import { NextResponse } from "next/server";
import prisma from "@iss/db";
import { actorIdFrom, resolveAdminUser } from "../../../../lib/api-auth";
import { applyJobTransition, type JobTransition } from "@iss/auth";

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

const TRANSITION_BY_STATUS: Record<string, JobTransition> = {
  CANCELLED: 'cancel',
  REFUNDED: 'refund',
  FAILED: 'fail',
  QUEUED: 'retry',
};

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const actorId = requiredString(body.actorId);
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const id = requiredString(body.id);
    const status = requiredString(body.status);
    const reason = requiredString(body.reason);

    if (!id || !status) {
      return NextResponse.json({ error: "Id and Status are required." }, { status: 400 });
    }

    const transition = TRANSITION_BY_STATUS[status];
    if (!transition) {
      return NextResponse.json({ error: `Unsupported job status ${status}.` }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await applyJobTransition(id, transition, {
        actorId: actorIdFrom(admin, actorId),
        reason: reason ?? `admin ${transition}`,
      }, tx);

      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin, actorId),
          action: `job.${transition}`,
          entityType: "Job",
          entityId: id,
          metadata: { status, reason },
        },
      });

      return result;
    });

    return NextResponse.json({ job: { id: updated.id, status: updated.status } });
  } catch (error) {
    if (error instanceof Error && 'status' in error) {
      return NextResponse.json({ error: error.message }, { status: (error as { status: number }).status });
    }
    console.error("admin_job_update_failed", { error });
    return NextResponse.json({ error: "Unable to update job status." }, { status: 500 });
  }
}
