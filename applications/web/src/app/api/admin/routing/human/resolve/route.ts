import { NextResponse } from 'next/server';

import prisma from '@iss/db';
import { resolveAdminUser } from '../../../../../../lib/api-auth';
import { ingestJobOutputs } from '@iss/ai-gateway';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const admin = await resolveAdminUser(request, body);
    if (admin instanceof NextResponse) return admin;

    const jobId = typeof body.jobId === 'string' ? body.jobId.trim() : '';
    const outputUrls = Array.isArray(body.outputUrls)
      ? body.outputUrls.filter((url): url is string => typeof url === 'string')
      : [];
    const operatorNotes = typeof body.notes === 'string' ? body.notes.trim() : '';

    if (!jobId) {
      return NextResponse.json({ error: 'jobId is required.' }, { status: 400 });
    }

    if (outputUrls.length === 0) {
      return NextResponse.json({ error: 'At least one outputUrl is required.' }, { status: 400 });
    }

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { project: true },
    });

    if (!job) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    if (!job.routingStatus || !['AWAITING_HUMAN', 'PENDING_HUMAN_REVIEW'].includes(job.routingStatus)) {
      return NextResponse.json({ error: 'Job is not in a human-routable routingStatus.' }, { status: 400 });
    }

    // Get capability from job input
    const jobInput = (job.input && typeof job.input === 'object' ? job.input : {}) as Record<string, unknown>;
    const capability = (jobInput.capability as string) ?? 'text_to_image';

    // Update Job status to HUMAN_COMPLETED
    await prisma.job.update({
      where: { id: job.id },
      data: {
        routingStatus: 'HUMAN_COMPLETED',
        humanNotes: operatorNotes || null,
      },
    });

    // Ingest the human-provided output URLs.
    // This downloads the outputs, uploads them to MinIO, registers them as Assets/Versions,
    // and settles the credit reservation.
    const reservationRef = `reservation:${job.id}`;
    const { assetIds } = await ingestJobOutputs({
      jobId: job.id,
      userId: job.project.ownerId,
      projectId: job.projectId,
      workspaceId: job.project.workspaceId,
      outputUrls,
      capability,
      costCredits: job.costCredits,
      reservationRef,
    });

    // Settle linked ModerationCase
    await prisma.moderationCase.updateMany({
      where: { entityType: 'job', entityId: job.id, status: 'PENDING' },
      data: {
        status: 'APPROVED',
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
    });

    // Record audit event
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: 'human_routing.resolve',
        entityType: 'job',
        entityId: job.id,
        metadata: { operatorNotes, outputUrls, assetIds },
      },
    }).catch(() => undefined);

    return NextResponse.json({
      success: true,
      jobId: job.id,
      assetIds,
    });
  } catch (error) {
    console.error('Failed to resolve human routed job:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
