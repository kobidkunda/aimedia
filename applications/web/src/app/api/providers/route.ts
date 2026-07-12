import { NextResponse } from 'next/server';

import prisma from '@iss/db';

export async function GET() {
  try {
    const providers = await prisma.provider.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        kind: true,
        enabled: true,
        baseUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ providers });
  } catch (error) {
    console.error('provider_health_failed', { error });
    return NextResponse.json({ error: 'Unable to load provider health.' }, { status: 500 });
  }
}
