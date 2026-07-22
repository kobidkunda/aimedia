-- Add watermark-removal job lineage, asset lineage, and MediaTransform.
-- Generated to match packages/db/prisma/schema.prisma additions.

-- Job fields for media/watermark processing stages.
ALTER TABLE "Job" ADD COLUMN "progress" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Job" ADD COLUMN "stage" TEXT;
ALTER TABLE "Job" ADD COLUMN "errorCode" TEXT;
ALTER TABLE "Job" ADD COLUMN "heartbeatAt" TIMESTAMP(3);
ALTER TABLE "Job" ADD COLUMN "cancelRequestedAt" TIMESTAMP(3);
ALTER TABLE "Job" ADD COLUMN "retryOfJobId" TEXT;
ALTER TABLE "Job" ADD COLUMN "outputAssetId" TEXT;
ALTER TABLE "Job" ADD COLUMN "estimatedCredits" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Job" ADD COLUMN "settledCredits" INTEGER;

-- Asset lineage fields.
ALTER TABLE "Asset" ADD COLUMN "purpose" TEXT;
ALTER TABLE "Asset" ADD COLUMN "lineageStatus" TEXT NOT NULL DEFAULT 'READY';
ALTER TABLE "Asset" ADD COLUMN "posterAssetId" TEXT;

-- MediaTransform record for every watermark removal transform.
CREATE TABLE "MediaTransform" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "operation" TEXT NOT NULL,
    "inputAssetId" TEXT NOT NULL,
    "maskAssetId" TEXT,
    "outputAssetId" TEXT,
    "profileId" TEXT,
    "profileVersion" TEXT,
    "detectorConfidence" DOUBLE PRECISION,
    "engine" TEXT NOT NULL,
    "engineVersion" TEXT NOT NULL,
    "parameters" JSONB NOT NULL,
    "metrics" JSONB NOT NULL,
    "attestation" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "MediaTransform_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "MediaTransform_jobId_key" ON "MediaTransform"("jobId");
CREATE INDEX "MediaTransform_inputAssetId_idx" ON "MediaTransform"("inputAssetId");
CREATE INDEX "MediaTransform_outputAssetId_idx" ON "MediaTransform"("outputAssetId");

-- Note: CreditReservation, ReservationStatus and other watermark-relevant
-- enums/models already exist from prior migrations.
