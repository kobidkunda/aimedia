import { beforeEach, describe, expect, it, vi } from 'vitest';

const processor = vi.hoisted(() => ({ value: undefined as unknown }));
const authorizeJob = vi.hoisted(() => vi.fn());
const sign = vi.hoisted(() => vi.fn(() => ({ context: {}, signature: 'signed' })));
const enqueue = vi.hoisted(() => vi.fn());
const prisma = vi.hoisted(() => ({
  paymentWebhookEvent: { findUnique: vi.fn(), updateMany: vi.fn(), update: vi.fn(), findMany: vi.fn() },
  payment: { create: vi.fn() }, creditLedger: { findFirst: vi.fn(), create: vi.fn() },
  workspaceMember: { findFirst: vi.fn() }, queueOutbox: { findMany: vi.fn(), update: vi.fn() },
  job: { updateMany: vi.fn() }, uploadSession: { updateMany: vi.fn() }, subscription: { findMany: vi.fn(), update: vi.fn() },
  $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback(prisma)),
}));

vi.mock('@iss/config', () => ({ default: () => ({ JOB_CONCURRENCY_SYSTEM: 1, AUTHORIZATION_CONTEXT_SECRET: 'x'.repeat(32) }) }));
vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/auth', () => ({ authorizeJob, signQueueAuthorizationContext: sign }));
vi.mock('@iss/billing', () => ({ credit: vi.fn() }));
vi.mock('@iss/observability', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@iss/queue', () => ({ QueueName: { system: 'system', generation: 'generation' }, enqueue, makeWorker: vi.fn((_name, fn) => { processor.value = fn; }) }));

import { recoverPendingWork, settlePaymentEvent } from '../../applications/worker-system/src/index';

const event = { id: 'event-db-1', gateway: 'stripe', gatewayEventId: 'evt-1', status: 'PENDING', payload: { data: { userId: 'user-1', workspaceId: 'workspace-1', gatewayPaymentId: 'pay-1', credits: 10, amountMinor: 999, currency: 'USD' } } };

describe('system authorization settlement and recovery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prisma.paymentWebhookEvent.findUnique.mockResolvedValue(event);
    prisma.paymentWebhookEvent.updateMany.mockResolvedValue({ count: 1 });
    prisma.workspaceMember.findFirst.mockResolvedValue({ id: 'member' });
    prisma.creditLedger.findFirst.mockResolvedValue({ balanceAfter: 5 });
    prisma.payment.create.mockResolvedValue({}); prisma.creditLedger.create.mockResolvedValue({}); prisma.paymentWebhookEvent.update.mockResolvedValue({});
    prisma.queueOutbox.findMany.mockResolvedValue([]); prisma.paymentWebhookEvent.findMany.mockResolvedValue([]); prisma.queueOutbox.update.mockResolvedValue({});
    authorizeJob.mockResolvedValue({ project: { workspaceId: 'workspace-1' } }); enqueue.mockResolvedValue({});
  });

  it('settles a verified event once with workspace-bound payment and ledger writes', async () => {
    await expect(settlePaymentEvent(event.id)).resolves.toEqual({ settled: true });
    expect(prisma.payment.create).toHaveBeenCalledWith({ data: expect.objectContaining({ workspaceId: 'workspace-1', userId: 'user-1' }) });
    expect(prisma.creditLedger.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'user-1', workspaceId: 'workspace-1' } }));
    expect(prisma.creditLedger.create).toHaveBeenCalledWith({ data: expect.objectContaining({ workspaceId: 'workspace-1', balanceAfter: 15 }) });
  });

  it('is idempotent for succeeded events and persists settlement failure', async () => {
    prisma.paymentWebhookEvent.findUnique.mockResolvedValueOnce({ ...event, status: 'SUCCEEDED' });
    await expect(settlePaymentEvent(event.id)).resolves.toEqual({ settled: false });
    expect(prisma.payment.create).not.toHaveBeenCalled();
    prisma.paymentWebhookEvent.findUnique.mockResolvedValueOnce(event);
    prisma.payment.create.mockRejectedValueOnce(new Error('payment insert failed'));
    await expect(settlePaymentEvent(event.id)).rejects.toThrow('payment insert failed');
    expect(prisma.paymentWebhookEvent.update).toHaveBeenLastCalledWith({ where: { id: event.id }, data: expect.objectContaining({ status: 'FAILED' }) });
  });

  it('rechecks current permission before retry and republishes idempotently', async () => {
    const outbox = { id: 'outbox-1', jobId: 'job-1', actorId: 'actor-1', workspaceId: 'workspace-1', capability: 'project.write', queueName: 'generation', jobName: 'generate' };
    prisma.queueOutbox.findMany.mockResolvedValueOnce([outbox]);
    authorizeJob.mockRejectedValueOnce(new Error('revoked'));
    await recoverPendingWork();
    expect(enqueue).not.toHaveBeenCalled();
    expect(prisma.queueOutbox.update).toHaveBeenCalledWith({ where: { id: 'outbox-1' }, data: expect.objectContaining({ attempts: { increment: 1 } }) });

    vi.clearAllMocks(); prisma.queueOutbox.findMany.mockResolvedValueOnce([outbox]); prisma.paymentWebhookEvent.findMany.mockResolvedValueOnce([]); authorizeJob.mockResolvedValueOnce({ project: { workspaceId: 'workspace-1' } }); enqueue.mockResolvedValueOnce({});
    await recoverPendingWork();
    expect(enqueue).toHaveBeenCalledWith('generation', 'generate', expect.objectContaining({ jobId: 'job-1', authorization: expect.anything() }), { jobId: 'outbox:outbox-1' });
    expect(prisma.queueOutbox.update).toHaveBeenCalledWith({ where: { id: 'outbox-1' }, data: expect.objectContaining({ status: 'PUBLISHED' }) });
  });
});
