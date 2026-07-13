import { NextResponse } from "next/server";
import { getPageUser } from "../../../lib/page-auth";

export async function GET() {
  const user = await getPageUser();
  return NextResponse.json({ user });
}
