import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { resolveApiUser } from '../../../lib/api-auth';

/**
 * Safe, authenticated model catalog. Never returns provider base URLs,
 * credentials, topology, or internal identifiers to customers. Use this instead
 * of the old public provider inventory which exposed infrastructure.
 */
export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const models = await prisma.providerModel.findMany({
      where: { enabled: true, provider: { enabled: true } },
      orderBy: { capability: 'asc' },
      select: {
        id: true,
        name: true,
        capability: true,
        creditCost: true,
      },
    });

    return NextResponse.json({
      models: models.map((model) => ({
        id: model.id,
        name: model.name,
        capability: model.capability,
        creditCost: model.creditCost,
      })),
    });
  } catch (error) {
    console.error('model_catalog_failed', { error });
    return NextResponse.json({ error: 'Unable to load model catalog.' }, { status: 500 });
  }
}
