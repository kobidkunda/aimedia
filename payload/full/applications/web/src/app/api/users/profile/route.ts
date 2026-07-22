import { NextResponse } from "next/server";
import prisma from "@iss/db";
import { resolveApiUser } from "../../../../lib/api-auth";

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name },
    });
    return NextResponse.json({ user: { id: updated.id, name: updated.name, email: updated.email } });
  } catch (error) {
    console.error("profile_update_failed", error);
    return NextResponse.json({ error: "Unable to update profile name." }, { status: 500 });
  }
}
