import { randomUUID } from 'node:crypto';

import prisma from '@iss/db';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { getAdminHumanRouting, getJobForUser } from '../../applications/web/src/lib/route-data';

const suffix = randomUUID();
let userId: string;
let projectId: string;
let jobHumanId: string;
let jobReviewId: string;
let caseId: string;

beforeAll(async () => {
  const user = await prisma.user.create({
    data: { email: `routing-${suffix}@example.test`, name: 'Routing Tester' },
  });
  userId = user.id;
  const project = await prisma.project.create({ data: { ownerId: user.id, name: 'Routing project' } });
  projectId = project.id;

  const humanJob = await prisma.job.create({
    data: {
      projectId,
      type: 'GENERATION',
      status: 'RUNNING',
      startedAt: new Date(),
      routingMode: 'HUMAN_ONLY',
      routingStatus: 'AWAITING_HUMAN',
      costCredits: 12,
      input: { prompt: 'make an ad', capability: 'text_to_image' },
    },
  });
  jobHumanId = humanJob.id;

  const reviewJob = await prisma.job.create({
    data: {
      projectId,
      type: 'GENERATION',
      status: 'RUNNING',
      startedAt: new Date(),
      routingMode: 'AI_WITH_HUMAN_REVIEW',
      routingStatus: 'PENDING_HUMAN_REVIEW',
      costCredits: 9,
      input: { prompt: 'make a second ad', capability: 'text_to_video' },
    },
  });
  jobReviewId = reviewJob.id;

  const moderationCase = await prisma.moderationCase.create({
    data: {
      kind: 'campaign_routing',
      entityType: 'job',
      entityId: jobHumanId,
      status: 'PENDING',
      reason: 'Job routed directly to human queue',
    },
  });
  caseId = moderationCase.id;
});

afterAll(async () => {
  await prisma.moderationCase.deleteMany({ where: { id: caseId } }).catch(() => undefined);
  await prisma.job.deleteMany({ where: { id: { in: [jobHumanId, jobReviewId] } } }).catch(() => undefined);
  await prisma.project.delete({ where: { id: projectId } }).catch(() => undefined);
  await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
});

describe('campaign human-routing data layer', () => {
  it('lists human-routed jobs with their moderation case', async () => {
    const rows = await getAdminHumanRouting();
    const human = rows.find((r) => r.id === jobHumanId);
    const review = rows.find((r) => r.id === jobReviewId);
    expect(human).toBeDefined();
    expect(human?.routingMode).toBe('HUMAN_ONLY');
    expect(human?.routingStatus).toBe('AWAITING_HUMAN');
    expect(human?.moderationCaseId).toBe(caseId);
    expect(human?.capability).toBe('text_to_image');
    expect(review?.routingMode).toBe('AI_WITH_HUMAN_REVIEW');
    expect(review?.routingStatus).toBe('PENDING_HUMAN_REVIEW');
  });

  it('exposes routing fields to the owner job detail view', async () => {
    const job = await getJobForUser(userId, jobHumanId);
    expect(job).not.toBeNull();
    expect(job?.routingMode).toBe('HUMAN_ONLY');
    expect(job?.routingStatus).toBe('AWAITING_HUMAN');
  });

  it('does not surface AI_ONLY jobs in the human queue', async () => {
  const aiJob = await prisma.job.create({
    data: {
      projectId,
      type: 'GENERATION',
      status: 'RUNNING',
      startedAt: new Date(),
      routingMode: 'AI_ONLY',
      input: { prompt: 'ai only', capability: 'text_to_image' },
    },
  });
    try {
      const rows = await getAdminHumanRouting();
      expect(rows.find((r) => r.id === aiJob.id)).toBeUndefined();
    } finally {
      await prisma.job.delete({ where: { id: aiJob.id } });
    }
  });
});
