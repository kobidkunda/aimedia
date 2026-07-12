CREATE OR REPLACE FUNCTION reject_immutable_row_change()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is append-only; % is prohibited', TG_TABLE_NAME, TG_OP
    USING ERRCODE = '55000';
END;
$$;

CREATE TRIGGER "CreditLedger_immutable"
BEFORE UPDATE OR DELETE ON "CreditLedger"
FOR EACH ROW EXECUTE FUNCTION reject_immutable_row_change();

ALTER TABLE "CreditGrant"
ADD CONSTRAINT "CreditGrant_amount_positive" CHECK ("amount" > 0);

ALTER TABLE "CreditNote"
ADD CONSTRAINT "CreditNote_amount_positive" CHECK ("amountMinor" > 0);

ALTER TABLE "ModelPricingRule"
ADD CONSTRAINT "ModelPricingRule_cost_nonnegative" CHECK ("costMinor" >= 0),
ADD CONSTRAINT "ModelPricingRule_window_valid" CHECK ("endsAt" IS NULL OR "endsAt" > "effectiveAt");

ALTER TABLE "JobAttempt"
ADD CONSTRAINT "JobAttempt_number_positive" CHECK ("attemptNumber" > 0),
ADD CONSTRAINT "JobAttempt_time_order" CHECK ("finishedAt" IS NULL OR "finishedAt" >= "startedAt"),
ADD CONSTRAINT "JobAttempt_terminal_finished" CHECK (
  ("status" = 'RUNNING' AND "finishedAt" IS NULL)
  OR ("status" <> 'RUNNING' AND "finishedAt" IS NOT NULL)
);

ALTER TABLE "Subscription"
ADD CONSTRAINT "Subscription_period_valid" CHECK ("currentPeriodEnd" > "currentPeriodStart"),
ADD CONSTRAINT "Subscription_amount_nonnegative" CHECK ("amountMinor" >= 0 AND "creditsPerPeriod" >= 0);

ALTER TABLE "WorkspaceInvitation"
ADD CONSTRAINT "WorkspaceInvitation_lifecycle_valid" CHECK (
  ("status" = 'PENDING' AND "acceptedAt" IS NULL AND "revokedAt" IS NULL)
  OR ("status" = 'ACCEPTED' AND "acceptedAt" IS NOT NULL AND "revokedAt" IS NULL)
  OR ("status" = 'REVOKED' AND "revokedAt" IS NOT NULL AND "acceptedAt" IS NULL)
  OR ("status" = 'EXPIRED' AND "acceptedAt" IS NULL)
);
