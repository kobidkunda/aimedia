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

    const cases = await prisma.moderationCase.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        subject: { select: { email: true } },
        reporter: { select: { email: true } },
      },
    });

    return NextResponse.json({ cases });
  } catch (error) {
    console.error("admin_moderation_cases_load_failed", { error });
    return NextResponse.json({ error: "Unable to load cases." }, { status: 500 });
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
      const uCase = await tx.moderationCase.update({
        where: { id },
        data: {
          status: status as any,
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin, actorId),
          action: "moderation.review",
          entityType: "ModerationCase",
          entityId: id,
          metadata: { status },
        },
      });

      return uCase;
    });

    return NextResponse.json({ case: updated });
  } catch (error) {
    console.error("admin_moderation_update_failed", { error });
    return NextResponse.json({ error: "Unable to update case." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const actorId = requiredString(body.actorId);
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const email = requiredString(body.email);
    const kind = requiredString(body.kind) || "PROMPT";
    const reason = requiredString(body.reason) || "Manual flagged by administrator";

    if (!email) { return NextResponse.json({ error: "email is required." }, { status: 400 }); }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Target user not found." }, { status: 404 });
    }

    const created = await prisma.moderationCase.create({
      data: {
        subjectUserId: user.id,
        reporterId: admin.id,
        kind,
        reason,
        status: "PENDING",
      },
    });

    return NextResponse.json({ case: created }, { status: 201 });
  } catch (error) {
    console.error("admin_moderation_create_failed", { error });
    return NextResponse.json({ error: "Unable to create case." }, { status: 500 });
  }
}
