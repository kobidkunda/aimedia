import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import type { NotificationStatus } from '@prisma/client';
import { apiError, resolveApiUser } from '../../../lib/api-auth';

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

export async function GET(request: Request) {
  try {
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const url = new URL(request.url);
    const status = url.searchParams.get('status') ?? 'UNREAD';
    const limit = Math.min(Number(url.searchParams.get('limit') ?? 50), 100);

    const notifications = await prisma.notification.findMany({
      where: { userId: user.id, ...(status !== 'ALL' ? { status: status as NotificationStatus } : {}) },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { id: true, title: true, body: true, link: true, status: true, kind: true, createdAt: true, readAt: true },
    });

    const unreadCount = await prisma.notification.count({ where: { userId: user.id, status: 'UNREAD' } });

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) { return apiError(error, 'Unable to load notifications.'); }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const action = str(body.action); // 'read', 'read_all'
    const notificationId = str(body.id);

    if (action === 'read_all') {
      await prisma.notification.updateMany({ where: { userId: user.id, status: 'UNREAD' }, data: { status: 'READ', readAt: new Date() } });
      return NextResponse.json({ ok: true });
    }

    if (action === 'read' && notificationId) {
      const n = await prisma.notification.findFirst({ where: { id: notificationId, userId: user.id } });
      if (!n) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
      await prisma.notification.update({ where: { id: notificationId }, data: { status: 'READ', readAt: new Date() } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'action (read|read_all) required.' }, { status: 400 });
  } catch (error) { return apiError(error, 'Unable to update notification.'); }
}
