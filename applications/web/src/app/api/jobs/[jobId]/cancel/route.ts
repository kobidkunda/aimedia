import { NextResponse } from 'next/server';
import type { Job } from '@prisma/client';

import prisma from '@iss/db';
import { applyJobTransition } from '@iss/auth';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../../lib/api-auth';

export async function POST(request: Request, context: { params: Promise<{ jobId: string }> }) {
  try {
    const { jobId } = await context.params;
    const user = await resolveApiUser(request);
    if (user instanceof NextResponse) return user;

    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    // Only the project owner or a workspace member with write access may cancel.
    await authorizeProjectAccess(user.id, job.projectId, 'project.write');

    if (job.status === 'SUCCEEDED' || job.status === 'REFUNDED') {
      return NextResponse.json({ error: 'Cannot cancel a finished job.' }, { status: 409 });
    }

    const result = await prisma.$transaction(async (tx) => {
      return applyJobTransition(jobId, 'cancel', { actorId: user.id, reason: 'user cancel' }, tx);
    });

    // Coordinate with the queue: remove any pending/active bull job.
    try {
      const { QueueName, getQueue } = await import('@iss/queue');
      const queue = getQueue(QueueName[job.type.toLowerCase() as keyof typeof QueueName] ?? QueueName.generation);
      await queue.remove(jobId).catch(() => undefined);
    } catch {
      // Queue coordination is best-effort; the DB state is authoritative.
    }

    return NextResponse.json({ job: result });
  } catch (error) {
    return apiError(error, 'Unable to cancel job.');
  }
}

export type { Job };
