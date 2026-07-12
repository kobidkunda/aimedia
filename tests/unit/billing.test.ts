import { beforeEach, describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  creditLedger: {
    create: vi.fn(),
    findFirst: vi.fn(),
  },
  $transaction: vi.fn(async (callback) => callback(prismaMock)),
}));

vi.mock('@iss/db', () => ({ default: prismaMock }));

describe('billing ledger helpers', () => {
  beforeEach(() => {
    prismaMock.creditLedger.create.mockReset();
    prismaMock.creditLedger.findFirst.mockReset();
    prismaMock.$transaction.mockReset();
    prismaMock.$transaction.mockImplementation(async (callback) => callback(prismaMock));
  });

  it('reserves spend once per reference', async () => {
    const { reserveSpend } = await import('../../packages/billing/src/index.js');

    prismaMock.creditLedger.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ balanceAfter: 20 })
      .mockResolvedValueOnce({
        id: 'ledger_1',
        userId: 'user_1',
        delta: -8,
        balanceAfter: 12,
        reason: 'SPEND',
        reference: 'job_1',
      });
    prismaMock.creditLedger.create.mockResolvedValueOnce({
      id: 'ledger_1',
      userId: 'user_1',
      delta: -8,
      balanceAfter: 12,
      reason: 'SPEND',
      reference: 'job_1',
    });

    const entry = await reserveSpend('user_1', 8, 'job_1');

    const duplicate = await reserveSpend('user_1', 8, 'job_1');

    expect(entry).toEqual(expect.objectContaining({ id: 'ledger_1', balanceAfter: 12 }));
    expect(duplicate).toEqual(expect.objectContaining({ id: 'ledger_1', balanceAfter: 12 }));
    expect(prismaMock.creditLedger.create).toHaveBeenCalledTimes(1);
  });

  it('refunds spend once per reference', async () => {
    const { refundSpend } = await import('../../packages/billing/src/index.js');

    prismaMock.creditLedger.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ balanceAfter: 12 })
      .mockResolvedValueOnce({
        id: 'refund_1',
        userId: 'user_1',
        delta: 8,
        balanceAfter: 20,
        reason: 'REFUND',
        reference: 'job_1',
      });
    prismaMock.creditLedger.create.mockResolvedValueOnce({
      id: 'refund_1',
      userId: 'user_1',
      delta: 8,
      balanceAfter: 20,
      reason: 'REFUND',
      reference: 'job_1',
    });

    const entry = await refundSpend('user_1', 8, 'job_1');

    const duplicate = await refundSpend('user_1', 8, 'job_1');

    expect(entry).toEqual(expect.objectContaining({ id: 'refund_1', balanceAfter: 20 }));
    expect(duplicate).toEqual(expect.objectContaining({ id: 'refund_1', balanceAfter: 20 }));
    expect(prismaMock.creditLedger.create).toHaveBeenCalledTimes(1);
  });
});
