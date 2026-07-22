import { NextResponse } from "next/server";
import prisma from "@iss/db";
import { resolveApiUser } from "../../../lib/api-auth";

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;
    const kits = await prisma.brandKit.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ kits });
  } catch (error) {
    return NextResponse.json({ error: "Unable to load brand kits." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }
    const kit = await prisma.brandKit.create({
      data: {
        ownerId: user.id,
        name,
        primaryColor: body.primaryColor || null,
        secondaryColor: body.secondaryColor || null,
        fontFamily: body.fontFamily || null,
      },
    });
    return NextResponse.json({ kit }, { status: 201 });
  } catch (error) {
    console.error("brand_kit_create_failed", error);
    return NextResponse.json({ error: "Unable to create brand kit." }, { status: 500 });
  }
}
