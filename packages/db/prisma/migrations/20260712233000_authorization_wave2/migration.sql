ALTER TABLE "QueueOutbox" ADD COLUMN "publishAttempt" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "PaymentWebhookEvent" ADD COLUMN "deliveryAttempt" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "QueueTransportEvent" (
  "id" TEXT NOT NULL,
  "outboxId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "QueueTransportEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "QueueTransportEvent_outboxId_createdAt_idx" ON "QueueTransportEvent"("outboxId", "createdAt");
ALTER TABLE "QueueTransportEvent" ADD CONSTRAINT "QueueTransportEvent_outboxId_fkey" FOREIGN KEY ("outboxId") REFERENCES "QueueOutbox"("id") ON DELETE CASCADE ON UPDATE CASCADE;
