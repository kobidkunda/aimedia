import prisma from '@iss/db';

import { getCreditBalance } from '@iss/billing';

export {
  credit,
  debit,
  currentBalance,
  getCreditBalance,
  hasBalance,
  refundSpend,
  reserveSpend,
  releaseReservation,
  settleReservation,
  reserveCredits,
  settleCreditReservation,
  releaseCreditReservation,
  expireReservation,
  expireStaleReservations,
  availableBalance,
  type LedgerReason,
} from '@iss/billing';

export interface EntitlementSummary {
  planCode: string | null;
  status: string | null;
  credits: number;
  includedCredits: number;
  storageBytes: number;
  maxProjects: number;
  maxExports: number;
  allowedModels: string[];
  teamSeats: number;
  queuePriority: number;
  trialDays: number;
}

/**
 * Resolves the effective entitlements for a user by combining their active
  * subscription plan with their live credit balance. Backend enforcement only;
  * the UI must never be the source of truth for permissions.
  */
export async function getEntitlements(userId: string): Promise<EntitlementSummary> {
  const [subscription, balance] = await Promise.all([
    prisma.subscription.findFirst({
      where: { userId, status: { in: ['ACTIVE', 'TRIALING'] } },
      include: { plan: true },
      orderBy: { currentPeriodEnd: 'desc' },
    }),
    getCreditBalance(userId),
  ]);

  if (!subscription) {
    return {
      planCode: null,
      status: null,
      credits: balance,
      includedCredits: 0,
      storageBytes: 0,
      maxProjects: 3,
      maxExports: 5,
      allowedModels: [],
      teamSeats: 1,
      queuePriority: 0,
      trialDays: 0,
    };
  }

  const plan = subscription.plan;
  const allowedModels = Array.isArray(plan.allowedModels)
    ? (plan.allowedModels as string[])
    : [];

  return {
    planCode: plan.code,
    status: subscription.status,
    credits: balance,
    includedCredits: plan.monthlyCredits,
    storageBytes: plan.includedStorageBytes,
    maxProjects: plan.maxProjects,
    maxExports: plan.maxExports,
    allowedModels,
    teamSeats: plan.teamSeats,
    queuePriority: plan.queuePriority,
    trialDays: plan.trialDays,
  };
}

export async function assertEntitlement(
  userId: string,
  requirement: { credits?: number; model?: string },
): Promise<EntitlementSummary> {
  const entitlements = await getEntitlements(userId);

  if (requirement.credits && entitlements.credits < requirement.credits) {
    throw Object.assign(new Error('Insufficient credits for this action'), {
      code: 'INSUFFICIENT_CREDITS',
    });
  }

  if (requirement.model && entitlements.allowedModels.length > 0 && !entitlements.allowedModels.includes(requirement.model)) {
    throw Object.assign(new Error('Model not available on current plan'), {
      code: 'MODEL_NOT_ENTITLED',
    });
  }

  return entitlements;
}
