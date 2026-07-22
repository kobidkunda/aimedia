import { describe, expect, it, vi } from 'vitest';

const prismaMock = vi.hoisted(() => ({
  subscriptionPlan: {
    findMany: vi.fn(),
  },
}));

vi.mock('@iss/db', () => ({ default: prismaMock }));

describe('CheckoutPage', () => {
  it('correctly maps search params and fetches active plans', async () => {
    prismaMock.subscriptionPlan.findMany.mockResolvedValueOnce([
      {
        id: 'plan_1',
        code: 'creator',
        name: 'Creator',
        monthlyCredits: 1000,
        priceMinor: 199900,
        currency: 'USD',
        annualCredits: 12000,
        annualPriceMinor: 1999000,
        trialDays: 14,
        features: ['feature 1'],
        active: true,
      },
    ]);

    const checkoutPageModule = await import('../../applications/web/src/app/(auth)/checkout/page');
    const searchParams = Promise.resolve({
      plan: 'creator',
      coupon: 'HALFOFF',
      workspaceId: 'workspace_123',
    });

    const pageElement = await checkoutPageModule.default({ searchParams });

    expect(prismaMock.subscriptionPlan.findMany).toHaveBeenCalled();
    expect(pageElement.props.initialPlanId).toBe('creator');
    expect(pageElement.props.initialCoupon).toBe('HALFOFF');
    expect(pageElement.props.initialWorkspaceId).toBe('workspace_123');
  });
});
