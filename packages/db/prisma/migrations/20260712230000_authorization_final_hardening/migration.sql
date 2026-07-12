-- Durable queue recovery and replay-resistant queued authorization.
CREATE TABLE "QueueOutbox" (
  "id" TEXT NOT NULL, "jobId" TEXT NOT NULL, "queueName" TEXT NOT NULL,
  "jobName" TEXT NOT NULL, "actorId" TEXT NOT NULL, "workspaceId" TEXT,
  "capability" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'PENDING',
  "attempts" INTEGER NOT NULL DEFAULT 0, "lastError" TEXT, "publishedAt" TIMESTAMP(3),
  "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QueueOutbox_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "QueueOutbox_jobId_key" ON "QueueOutbox"("jobId");
CREATE INDEX "QueueOutbox_status_nextAttemptAt_idx" ON "QueueOutbox"("status", "nextAttemptAt");
ALTER TABLE "QueueOutbox" ADD CONSTRAINT "QueueOutbox_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "QueueAuthorizationNonce" (
  "id" TEXT NOT NULL, "jobId" TEXT NOT NULL, "nonce" TEXT NOT NULL,
  "consumedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QueueAuthorizationNonce_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "QueueAuthorizationNonce_nonce_key" ON "QueueAuthorizationNonce"("nonce");
CREATE INDEX "QueueAuthorizationNonce_jobId_idx" ON "QueueAuthorizationNonce"("jobId");
ALTER TABLE "QueueAuthorizationNonce" ADD CONSTRAINT "QueueAuthorizationNonce_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "PaymentWebhookEvent" (
  "id" TEXT NOT NULL, "gateway" TEXT NOT NULL, "gatewayEventId" TEXT NOT NULL,
  "eventType" TEXT NOT NULL, "payload" JSONB NOT NULL, "signatureHash" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING', "attempts" INTEGER NOT NULL DEFAULT 0,
  "lastError" TEXT, "processedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PaymentWebhookEvent_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaymentWebhookEvent_gateway_gatewayEventId_key" ON "PaymentWebhookEvent"("gateway", "gatewayEventId");
CREATE INDEX "PaymentWebhookEvent_status_createdAt_idx" ON "PaymentWebhookEvent"("status", "createdAt");

-- Nullable by design: NULL means personal for newly-created records; pre-migration
-- NULL rows are legacy/unclassified and require the documented remediation drill.
ALTER TABLE "CreditLedger" ADD COLUMN "workspaceId" TEXT;
ALTER TABLE "Payment" ADD COLUMN "workspaceId" TEXT;
ALTER TABLE "Invoice" ADD COLUMN "workspaceId" TEXT;
CREATE INDEX "CreditLedger_workspaceId_userId_createdAt_idx" ON "CreditLedger"("workspaceId", "userId", "createdAt");
CREATE INDEX "Payment_workspaceId_userId_createdAt_idx" ON "Payment"("workspaceId", "userId", "createdAt");
CREATE INDEX "Invoice_workspaceId_userId_createdAt_idx" ON "Invoice"("workspaceId", "userId", "createdAt");
ALTER TABLE "CreditLedger" ADD CONSTRAINT "CreditLedger_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
