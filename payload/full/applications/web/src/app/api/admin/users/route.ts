import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { actorIdFrom, resolveAdminUser } from '../../../../lib/api-auth';

const ROLES = new Set(['USER', 'ADMIN', 'SUPPORT']);

function requiredString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function serializeUser(user: {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  try {
    const admin = await resolveAdminUser(request);
    if (admin instanceof NextResponse) return admin;
    const url = new URL(request.url);
    const query = requiredString(url.searchParams.get('q'));

    const users = await prisma.user.findMany({
      ...(query
        ? {
            where: {
              OR: [
                { email: { contains: query, mode: 'insensitive' as const } },
                { name: { contains: query, mode: 'insensitive' as const } },
              ],
            },
          }
        : {}),
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ users: users.map(serializeUser) });
  } catch (error) {
    console.error('admin_users_load_failed', { error });
    return NextResponse.json({ error: 'Unable to load users.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;
    const email = requiredString(body.email)?.toLowerCase();
    const name = requiredString(body.name);
    const role = requiredString(body.role)?.toUpperCase() ?? 'USER';

    if (!email || !ROLES.has(role)) {
      return NextResponse.json({ error: 'email and valid role are required.' }, { status: 400 });
    }

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { email, name: name ?? null, role: role as never },
      });
      await tx.auditLog.create({
        data: {
          actorId: actorIdFrom(admin),
          action: 'user.create',
          entityType: 'User',
          entityId: created.id,
          metadata: { email, role },
        },
      });
      return created;
    });

    return NextResponse.json({ user: serializeUser(user) }, { status: 201 });
  } catch (error) {
    console.error('admin_user_create_failed', { error });
    return NextResponse.json({ error: 'Unable to create user.' }, { status: 500 });
  }
}
