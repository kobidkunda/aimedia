import { NextResponse } from "next/server";
import prisma from "@iss/db";
import { resolveApiUser } from "../../../lib/api-auth";

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;
    const tickets = await prisma.supportTicket.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ tickets });
  } catch (error) {
    return NextResponse.json({ error: "Unable to load support tickets." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const description = typeof body.body === "string" ? body.body.trim() : "";
    const priority = typeof body.priority === "string" ? body.priority.toUpperCase() : "NORMAL";

    if (!subject || !description) {
      return NextResponse.json({ error: "Subject and explanation are required." }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        userId: user.id,
        subject,
        body: description,
        priority: priority as any,
        status: "OPEN",
      },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error("support_ticket_create_failed", error);
    return NextResponse.json({ error: "Unable to create support ticket." }, { status: 500 });
  }
}
