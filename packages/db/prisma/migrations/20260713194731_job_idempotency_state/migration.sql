-- P0-040/041: persist Job.idempotencyKey and enforce scoped uniqueness per
-- project. A partial unique index keeps nulls unrestricted while guaranteeing
-- that a given (projectId, idempotencyKey) pair can appear at most once.
-- Also clears any legacy JSON-only idempotency values into the column.
UPDATE "Job" SET "idempotencyKey" = "input"->>'idempotencyKey'
  WHERE "idempotencyKey" IS NULL AND "input"->>'idempotencyKey' IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "Job_projectId_idempotencyKey_key"
  ON "Job" ("projectId", "idempotencyKey")
  WHERE "idempotencyKey" IS NOT NULL;
