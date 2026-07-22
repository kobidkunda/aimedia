import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

import prisma from '@iss/db';
import { signQueueAuthorizationContext } from '@iss/auth';
import { QueueName, enqueue } from '@iss/queue';
import { apiError, authorizeProjectAccess, resolveApiUser } from '../../../../lib/api-auth';

const ExportRequest = z.object({
  projectId: z.string().min(1),
  assetIds: z.array(z.string().min(1)).min(1),
  preset: z.enum(['reels', 'shorts', 'square', 'landscape', 'whatsapp', 'ecommerce']),
  codec: z.string().min(1).max(30).optional(),
  resolution: z.string().min(1).max(20).optional(),
});

export async function POST(request: Request) {
  try {
    const body = ExportRequest.parse(await request.json());
    const user = await resolveApiUser(request, body);
    if (user instanceof NextResponse) return user;

    const project = await authorizeProjectAccess(user.id, body.projectId, 'project.write');
    const assets = await prisma.asset.findMany({
      where: {
        id: { in: body.assetIds },
        projectId: body.projectId,
        deletedAt: null,
      },
      select: { id: true },
    });
    if (assets.length !== body.assetIds.length) {
      return NextResponse.json({ error: 'One or more export assets are unavailable.' }, { status: 409 });
    }

    const idempotencyKey = `product-ad-export:${body.projectId}:${body.assetIds.join(',')}:${body.preset}:${body.resolution ?? '720p'}`;
    const existing = await prisma.job.findFirst({
      where: {
        projectId: body.projectId,
        idempotencyKey,
      },
    });
    if (existing) {
      return NextResponse.json({
        job: {
          id: existing.id,
          projectId: existing.projectId,
          status: existing.status,
          type: existing.type,
          preset: body.preset,
          createdAt: existing.createdAt.toISOString(),
        },
        idempotent: true,
      });
    }

    const job = await prisma.job.create({
      data: {
        projectId: body.projectId,
        type: 'EXPORT',
        status: 'QUEUED',
        input: {
          operation: 'export',
          assetIds: body.assetIds,
          preset: body.preset,
          codec: body.codec ?? 'H.264',
          resolution: body.resolution ?? '720p',
        },
        costCredits: 0,
        idempotencyKey,
      },
    });
    const outbox = await prisma.queueOutbox.create({
      data: {
        jobId: job.id,
        queueName: QueueName.media,
        jobName: 'export',
        actorId: user.id,
        workspaceId: project.workspaceId ?? null,
        capability: 'project.write',
      },
    });
    const authorization = signQueueAuthorizationContext({
      actorId: user.id,
      workspaceId: project.workspaceId ?? null,
      resourceId: job.id,
      capability: 'project.write',
      issuedAt: Date.now(),
      nonce: randomUUID(),
      version: 1,
    }, process.env.AUTHORIZATION_CONTEXT_SECRET ?? '');

    try {
      await enqueue(QueueName.media, 'export', { jobId: job.id, authorization }, {
        jobId: `outbox-${outbox.id}-attempt-0`,
      });
      await prisma.queueOutbox.update({
        where: { id: outbox.id },
        data: { status: 'PUBLISHED', publishedAt: new Date(), attempts: { increment: 1 }, lastError: null },
      });
    } catch (error) {
      await prisma.queueOutbox.update({
        where: { id: outbox.id },
        data: {
          status: 'PENDING',
          attempts: { increment: 1 },
          lastError: error instanceof Error ? error.message.slice(0, 500) : 'queue publication failed',
          nextAttemptAt: new Date(Date.now() + 30_000),
        },
      });
    }

    return NextResponse.json({
      job: {
        id: job.id,
        projectId: job.projectId,
        status: job.status,
        type: job.type,
        preset: body.preset,
        createdAt: job.createdAt.toISOString(),
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid export request.' }, { status: 400 });
    }
    return apiError(error, 'Unable to start export.');
  }
}
