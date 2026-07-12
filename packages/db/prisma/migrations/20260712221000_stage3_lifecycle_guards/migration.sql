ALTER TABLE "Job"
ADD CONSTRAINT "Job_lifecycle_valid" CHECK (
  ("status" = 'QUEUED' AND "startedAt" IS NULL AND "finishedAt" IS NULL)
  OR ("status" = 'RUNNING' AND "startedAt" IS NOT NULL AND "finishedAt" IS NULL)
  OR ("status" IN ('SUCCEEDED', 'FAILED', 'CANCELLED', 'REFUNDED') AND "finishedAt" IS NOT NULL)
);

ALTER TABLE "Invoice"
ADD CONSTRAINT "Invoice_paid_timestamp_valid" CHECK (
  ("status" = 'PAID' AND "paidAt" IS NOT NULL)
  OR ("status" <> 'PAID' AND "paidAt" IS NULL)
);

ALTER TABLE "CreditGrant"
ADD CONSTRAINT "CreditGrant_consumption_time_valid" CHECK (
  "consumedAt" IS NULL OR "consumedAt" >= "createdAt"
);

CREATE OR REPLACE FUNCTION validate_refund_against_payment()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  payment_amount integer;
  payment_currency text;
  payment_user text;
  refunded_amount bigint;
BEGIN
  SELECT "amountMinor", "currency", "userId"
    INTO payment_amount, payment_currency, payment_user
    FROM "Payment" WHERE "id" = NEW."paymentId" FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Refund payment does not exist' USING ERRCODE = '23503';
  END IF;
  IF NEW."currency" <> payment_currency OR NEW."userId" <> payment_user THEN
    RAISE EXCEPTION 'Refund currency and user must match payment' USING ERRCODE = '23514';
  END IF;

  SELECT COALESCE(SUM("amountMinor"), 0) INTO refunded_amount
    FROM "Refund"
   WHERE "paymentId" = NEW."paymentId"
     AND "status" IN ('PENDING', 'SUCCEEDED')
     AND "id" <> NEW."id";

  IF refunded_amount + NEW."amountMinor" > payment_amount THEN
    RAISE EXCEPTION 'Cumulative refund exceeds payment amount' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "Refund_payment_invariant"
BEFORE INSERT OR UPDATE ON "Refund"
FOR EACH ROW EXECUTE FUNCTION validate_refund_against_payment();
