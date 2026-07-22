import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const processor = vi.hoisted(() => ({ value: undefined as unknown }));
const authorizeJob = vi.hoisted(() => vi.fn());
const sign = vi.hoisted(() => vi.fn(() => ({ context: {}, signature: 'signed' })));
const enqueue = vi.hoisted(() => vi.fn());
const prisma = vi.hoisted(() => ({
  paymentWebhookEvent: { findUnique: vi.fn(), updateMany: vi.fn(), update: vi.fn(), findMany: vi.fn() },
  payment: { create: vi.fn() }, creditLedger: { findFirst: vi.fn(), create: vi.fn() },
  invoice: { update: vi.fn() },
  workspaceMember: { findFirst: vi.fn() }, queueOutbox: { findMany: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
  queueEvent: { create: vi.fn() },
  job: { updateMany: vi.fn() }, uploadSession: { updateMany: vi.fn() }, subscription: { findMany: vi.fn(), update: vi.fn() },
  $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback(prisma)),
  $executeRaw: vi.fn(async () => 1),
}));

vi.mock('@iss/config', () => ({ default: () => ({ JOB_CONCURRENCY_SYSTEM: 1, AUTHORIZATION_CONTEXT_SECRET: 'x'.repeat(32) }) }));
vi.mock('@iss/db', () => ({ default: prisma }));
vi.mock('@iss/auth', () => ({ authorizeJob, signQueueAuthorizationContext: sign }));
vi.mock('@iss/billing', () => ({ credit: vi.fn() }));
vi.mock('@iss/observability', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@iss/queue', () => ({ QueueName: { system: 'system', generation: 'generation' }, enqueue, makeWorker: vi.fn((_name, fn) => { processor.value = fn; }) }));

import { recoverPendingWork, settlePaymentEvent, startRecoveryLoop } from '../../applications/worker-system/src/index';

const event = { id: 'event-db-1', gateway: 'stripe', gatewayEventId: 'evt-1', status: 'PENDING', payload: { data: { userId: 'user-1', workspaceId: 'workspace-1', gatewayPaymentId: 'pay-1', invoiceId: 'invoice-1', credits: 10, amountMinor: 999, currency: 'USD' } } };

describe('system authorization settlement and recovery', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    prisma.paymentWebhookEvent.findUnique.mockResolvedValue(event);
    prisma.paymentWebhookEvent.updateMany.mockResolvedValue({ count: 1 });
    prisma.workspaceMember.findFirst.mockResolvedValue({ id: 'member' });
    prisma.creditLedger.findFirst.mockResolvedValue({ balanceAfter: 5 });
    prisma.payment.create.mockResolvedValue({}); prisma.creditLedger.create.mockResolvedValue({}); prisma.paymentWebhookEvent.update.mockResolvedValue({});
    prisma.queueOutbox.findMany.mockResolvedValue([]); prisma.paymentWebhookEvent.findMany.mockResolvedValue([]); prisma.queueOutbox.update.mockResolvedValue({});
    prisma.queueOutbox.updateMany.mockResolvedValue({ count: 1 });
    authorizeJob.mockResolvedValue({ project: { workspaceId: 'workspace-1' } }); enqueue.mockResolvedValue({});
  });

  it('settles a verified event once with workspace-bound payment and ledger writes', async () => {
    await expect(settlePaymentEvent(event.id)).resolves.toEqual({ settled: true });
    expect(prisma.payment.create).toHaveBeenCalledWith({ data: expect.objectContaining({ workspaceId: 'workspace-1', userId: 'user-1' }) });
    expect(prisma.creditLedger.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'user-1', workspaceId: 'workspace-1' } }));
    expect(prisma.creditLedger.create).toHaveBeenCalledWith({ data: expect.objectContaining({ workspaceId: 'workspace-1', balanceAfter: 15 }) });
    expect(prisma.invoice.update).toHaveBeenCalledWith({
      where: { id: 'invoice-1' },
      data: { status: 'PAID', paidAt: expect.any(Date) },
    });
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
    const outbox = { id: 'outbox-1', jobId: 'job-1', actorId: 'actor-1', workspaceId: 'workspace-1', capability: 'project.write', queueName: 'generation', jobName: 'generate', status: 'PENDING', publishAttempt: 0 };
    prisma.queueOutbox.findMany.mockResolvedValueOnce([outbox]);
    authorizeJob.mockRejectedValueOnce(Object.assign(new Error('revoked'), { code: 'RESOURCE_NOT_FOUND', status: 404 }));
    await recoverPendingWork();
    expect(enqueue).not.toHaveBeenCalled();
    expect(prisma.queueOutbox.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ id: 'outbox-1' }), data: expect.objectContaining({ status: 'DENIED' }) }));

    vi.clearAllMocks(); prisma.queueOutbox.findMany.mockResolvedValueOnce([outbox]); prisma.paymentWebhookEvent.findMany.mockResolvedValueOnce([]); authorizeJob.mockResolvedValueOnce({ project: { workspaceId: 'workspace-1' } }); enqueue.mockResolvedValueOnce({});
    await recoverPendingWork();
    expect(enqueue).toHaveBeenCalledWith('generation', 'generate', expect.objectContaining({ jobId: 'job-1', authorization: expect.anything() }), { jobId: 'outbox-outbox-1-attempt-1' });
    expect(prisma.queueOutbox.update).toHaveBeenCalledWith({ where: { id: 'outbox-1' }, data: expect.objectContaining({ status: 'PUBLISHED' }) });
  });

  it('recovers an expired published context with a CAS-versioned attempt', async () => {
    prisma.queueOutbox.findMany.mockResolvedValueOnce([{ id: 'outbox-1', jobId: 'job-1', actorId: 'actor-1', workspaceId: 'workspace-1', capability: 'project.write', queueName: 'generation', jobName: 'generate', status: 'PUBLISHED', publishAttempt: 2, publishedAt: new Date(0), job: { status: 'QUEUED' } }]);
    await recoverPendingWork();
    expect(prisma.queueOutbox.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ publishAttempt: 2 }), data: expect.objectContaining({ status: 'PUBLISHING', publishAttempt: 3 }) }));
    expect(enqueue).toHaveBeenCalledWith('generation', 'generate', expect.anything(), { jobId: 'outbox-outbox-1-attempt-3' });
  });

  it('versions recovered failed payment jobs under a PostgreSQL claim', async () => {
    prisma.paymentWebhookEvent.findMany.mockResolvedValueOnce([{ id: 'event-1', status: 'FAILED', deliveryAttempt: 3 }]);
    await recoverPendingWork();
    expect(prisma.paymentWebhookEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'event-1', status: 'FAILED', deliveryAttempt: 3 } }));
    expect(enqueue).toHaveBeenCalledWith('system', 'payment-settlement', { task: 'payment-settlement', referenceId: 'event-1' }, expect.objectContaining({ jobId: 'payment-event-1-attempt-4' }));
  });

  it('periodically recovers durable payment events after an initial publication failure', async () => {
    vi.useFakeTimers();
    prisma.paymentWebhookEvent.findMany.mockResolvedValueOnce([{ id: 'event-1', status: 'PENDING', deliveryAttempt: 0 }]);

    const timer = startRecoveryLoop(1_000);
    await vi.advanceTimersByTimeAsync(1_000);
    clearInterval(timer);

    expect(enqueue).toHaveBeenCalledWith(
      'system',
      'payment-settlement',
      { task: 'payment-settlement', referenceId: 'event-1' },
      expect.objectContaining({ jobId: 'payment-event-1-attempt-1' }),
    );
  });
});
