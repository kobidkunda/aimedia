import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import prisma from '@iss/db';
import { settlePaymentEvent } from '../../applications/worker-system/src/payment-settlement';

const suffix = randomUUID();
let userId: string;
let workspaceId: string;
const eventIds: string[] = [];

describe('concurrent payment balance serialization', () => {
  beforeAll(async () => {
    const user = await prisma.user.create({ data: { email: `balance-${suffix}@example.test` } });
    const workspace = await prisma.workspace.create({ data: { name: `Balance ${suffix}` } });
    userId = user.id; workspaceId = workspace.id;
    await prisma.workspaceMember.create({ data: { userId, workspaceId, roleName: 'OWNER' } });
    for (const [index, credits] of [7, 5].entries()) {
      const row = await prisma.paymentWebhookEvent.create({ data: {
        gateway: 'stripe', gatewayEventId: `evt-${suffix}-${index}`, eventType: 'payment_intent.succeeded', signatureHash: 'hash',
        payload: { data: { userId, workspaceId, gatewayPaymentId: `pi-${suffix}-${index}`, credits, amountMinor: 100 + index, currency: 'USD' } },
      } });
      eventIds.push(row.id);
    }
  });

  afterAll(async () => {
    // CreditLedger is append-only by database trigger; leave ledger-bearing
    // fixture principals in the isolated test database.
    await prisma.payment.deleteMany({ where: { userId } });
    await prisma.paymentWebhookEvent.deleteMany({ where: { id: { in: eventIds } } });
  });

  it('serializes same-scope settlement without a lost balance update', async () => {
    await Promise.all(eventIds.map(settlePaymentEvent));
    const rows = await prisma.creditLedger.findMany({ where: { userId, workspaceId, reason: 'PURCHASE' } });
    // Both purchases must land exactly once and serialize on the balance scope
    // so no update is lost. The intermediate balanceAfter values depend on the
    // settle order (+7 then +5 yields [7, 12]; +5 then +7 yields [5, 12]) but the
    // final balance and the set of purchases are invariant.
    expect(rows).toHaveLength(2);
    const balances = rows.map(({ balanceAfter }) => balanceAfter).sort((a, b) => a - b);
    // Both purchases landed and serialized on the balance scope: the smaller
    // balance is the first settled credit (5 or 7) and the larger is the final
    // balance (12). The specific first value depends on settle order.
    expect(balances[1]).toBe(12);
    expect([5, 7]).toContain(balances[0]);
    expect(await prisma.paymentWebhookEvent.count({ where: { id: { in: eventIds }, status: 'SUCCEEDED' } })).toBe(2);
  });
});
