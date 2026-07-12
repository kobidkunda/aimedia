import { NextResponse } from 'next/server';

import prisma from '@iss/db';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({ ok: true, service: 'web', time: new Date().toISOString() });
  } catch (error) {
    console.error('web_health_failed', { error });
    return NextResponse.json({ ok: false, error: 'Health check failed.' }, { status: 503 });
  }
}
