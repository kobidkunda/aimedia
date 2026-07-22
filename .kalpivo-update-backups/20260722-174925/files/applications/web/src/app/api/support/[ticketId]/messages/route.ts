import { NextResponse } from 'next/server';
import prisma from '@iss/db';
import { apiError, resolveApiUser } from '../../../../../lib/api-auth';

function str(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

export async function GET(request: Request, context: { params: Promise<{ ticketId: string }> }) {
  try {
    const { ticketId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    // Check ownership of the ticket, or isAdmin
    const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!ticket) return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
    const isOwner = ticket.userId === user.id;
    const isAdmin = user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
    }

    const messages = await prisma.supportMessage.findMany({
      where: {
        ticketId,
        // Hide internal notes from ordinary users
        ...(!isAdmin ? { internal: false } : {}),
      },
      include: { author: { select: { name: true, email: true, role: true } } },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({
      messages: messages.map((m) => ({
        id: m.id,
        body: m.body,
        internal: m.internal,
        createdAt: m.createdAt.toISOString(),
        author: {
          name: m.author.name,
          email: m.author.email,
          role: m.author.role,
        },
      })),
    });
  } catch (error) { return apiError(error, 'Unable to load support messages.'); }
}

export async function POST(request: Request, context: { params: Promise<{ ticketId: string }> }) {
  try {
    const { ticketId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
    if (!ticket) return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
    const isOwner = ticket.userId === user.id;
    const isAdmin = user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
    }

    const text = str(body.body);
    const internal = Boolean(body.internal ?? false);

    if (!text) {
      return NextResponse.json({ error: 'body is required.' }, { status: 400 });
    }

    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.supportMessage.create({
        data: {
          ticketId,
          authorId: user.id,
          body: text,
          internal: isAdmin ? internal : false,
        },
      });

      // Update ticket updated timestamp
      await tx.supportTicket.update({
        where: { id: ticketId },
        data: { updatedAt: new Date() },
      });

      // If staff replies (admin), notify the ticket creator user
      if (isAdmin && !internal) {
        await tx.notification.create({
          data: {
            userId: ticket.userId,
            title: `Reply to Support Ticket: ${ticket.subject}`,
            body: text.slice(0, 100) + '...',
            link: `/help?ticketId=${ticketId}`,
            kind: 'support',
          },
        });
      }

      return msg;
    });

    return NextResponse.json({
      message: {
        id: message.id,
        body: message.body,
        internal: message.internal,
        createdAt: message.createdAt.toISOString(),
      },
    }, { status: 201 });
  } catch (error) { return apiError(error, 'Unable to post message.'); }
}
