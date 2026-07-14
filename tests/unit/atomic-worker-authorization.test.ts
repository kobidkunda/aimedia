import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ status: 'QUEUED', events: 0, eventFailure: false, claimCount: 1 }));
const authorizeJob = vi.hoisted(() => vi.fn());
const prisma = vi.hoisted(() => ({
  $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => {
    const snapshot = { ...state };
    try { return await callback(prisma); } catch (error) { Object.assign(state, snapshot); throw error; }
  }),
  job: { updateMany: vi.fn(async ({ data }: { data: { status: string } }) => {
    if (data.status === 'FAILED') state.status = 'FAILED';
    if (data.status === 'RUNNING') { if (state.claimCount === 1) state.status = 'RUNNING'; return { count: state.claimCount }; }
    return { count: 1 };
  }) },
  queueEvent: { create: vi.fn(async () => { if (state.eventFailure) throw new Error('audit unavailable'); state.events++; return {}; }) },
  queueAuthorizationNonce: { create: vi.fn(async () => ({})) },
  queueOutbox: { findFirst: vi.fn(async () => ({ id: 'outbox-1' })), update: vi.fn(async () => ({})) },
  queueTransportEvent: { create: vi.fn(async () => ({})) },
}));

vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('../../packages/auth/src/resource-authorization', () => ({ authorizeJob }));

import { signQueueAuthorizationContext } from '../../packages/auth/src/queue-authorization';
import { authorizeAndClaimQueuedJob, denyQueuedJobAtomically } from '../../packages/auth/src/worker-authorization';

const secret = 'test-only-authorization-context-secret-32-bytes';
process.env.AUTHORIZATION_CONTEXT_SECRET = secret;
const signed = () => signQueueAuthorizationContext({ actorId: 'actor', workspaceId: 'workspace', resourceId: 'job', capability: 'project.write', issuedAt: Date.now(), nonce: crypto.randomUUID(), version: 1 }, secret);

describe('atomic worker authorization', () => {
  beforeEach(() => { vi.clearAllMocks(); Object.assign(state, { status: 'QUEUED', events: 0, eventFailure: false, claimCount: 1 }); authorizeJob.mockResolvedValue({ project: { workspaceId: 'workspace' } }); });

  it('rolls back denial state when the audit event insert fails', async () => {
    state.eventFailure = true;
    await expect(denyQueuedJobAtomically('job')).rejects.toThrow('audit unavailable');
    expect(state.status).toBe('QUEUED');
    expect(state.events).toBe(0);
  });

  it('allows only the successful compare-and-set claim to proceed', async () => {
    await expect(authorizeAndClaimQueuedJob({ jobId: 'job', authorization: signed() })).resolves.toBe(true);
    state.status = 'QUEUED'; state.claimCount = 0;
    await expect(authorizeAndClaimQueuedJob({ jobId: 'job', authorization: signed() })).resolves.toBe(false);
    expect(state.status).toBe('QUEUED');
  });

  it('audits forged transport against a trusted outbox without mutating the job', async () => {
    const forged = { ...signed(), signature: '0'.repeat(64) };
    await expect(authorizeAndClaimQueuedJob({ jobId: 'job', authorization: forged, queuedJobId: 'outbox-outbox-1-attempt-0' })).rejects.toThrow(/signature/i);
    expect(prisma.queueTransportEvent.create).toHaveBeenCalledWith({ data: expect.objectContaining({ outboxId: 'outbox-1', kind: 'authorization.transport_denied' }) });
    expect(prisma.queueOutbox.update).toHaveBeenCalledWith({ where: { id: 'outbox-1' }, data: expect.objectContaining({ status: 'PENDING' }) });
    expect(prisma.job.updateMany).not.toHaveBeenCalled();
  });
});
