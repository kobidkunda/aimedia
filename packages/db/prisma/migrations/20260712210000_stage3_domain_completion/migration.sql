-- CreateEnum
CREATE TYPE "WorkspaceRole" AS ENUM ('owner', 'admin', 'editor', 'reviewer', 'viewer', 'billing-manager');

-- CreateEnum
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('ACTIVE', 'CAPTURED', 'RELEASED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "JobAttemptStatus" AS ENUM ('RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED');

-- DropIndex
DROP INDEX "ModelPricingRule_modelId_capability_idx";

-- DropIndex
DROP INDEX "WorkspaceInvitation_workspaceId_idx";

-- AlterTable
ALTER TABLE "Asset" ADD COLUMN     "folderId" TEXT;

-- AlterTable
ALTER TABLE "CreditLedger" ADD COLUMN     "reservationId" TEXT;

-- AlterTable
ALTER TABLE "ModelPricingRule" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "endsAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WorkspaceInvitation" ADD COLUMN     "acceptedAt" TIMESTAMP(3),
ADD COLUMN     "revokedAt" TIMESTAMP(3),
ADD COLUMN     "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "WorkspaceInvitation"
    WHERE lower("role") NOT IN ('owner', 'admin', 'editor', 'reviewer', 'viewer', 'billing-manager')
  ) THEN
    RAISE EXCEPTION 'Unsupported WorkspaceInvitation.role value; migrate it explicitly before continuing';
  END IF;
END $$;

ALTER TABLE "WorkspaceInvitation"
ALTER COLUMN "role" TYPE "WorkspaceRole"
USING CASE lower("role")
  WHEN 'owner' THEN 'owner'::"WorkspaceRole"
  WHEN 'admin' THEN 'admin'::"WorkspaceRole"
  WHEN 'editor' THEN 'editor'::"WorkspaceRole"
  WHEN 'reviewer' THEN 'reviewer'::"WorkspaceRole"
  WHEN 'viewer' THEN 'viewer'::"WorkspaceRole"
  WHEN 'billing-manager' THEN 'billing-manager'::"WorkspaceRole"
END;

ALTER TABLE "WorkspaceInvitation" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "WorkspaceMember"
    WHERE lower("roleName") NOT IN ('owner', 'admin', 'editor', 'reviewer', 'viewer', 'billing-manager')
  ) THEN
    RAISE EXCEPTION 'Unsupported WorkspaceMember.roleName value; migrate it explicitly before continuing';
  END IF;
END $$;

ALTER TABLE "WorkspaceMember"
ALTER COLUMN "roleName" TYPE "WorkspaceRole"
USING CASE lower("roleName")
  WHEN 'owner' THEN 'owner'::"WorkspaceRole"
  WHEN 'admin' THEN 'admin'::"WorkspaceRole"
  WHEN 'editor' THEN 'editor'::"WorkspaceRole"
  WHEN 'reviewer' THEN 'reviewer'::"WorkspaceRole"
  WHEN 'viewer' THEN 'viewer'::"WorkspaceRole"
  WHEN 'billing-manager' THEN 'billing-manager'::"WorkspaceRole"
END;

-- CreateTable
CREATE TABLE "Folder" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "workspaceId" TEXT,
    "parentId" TEXT,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Folder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "projectId" TEXT,
    "workspaceId" TEXT,
    "imageAssetId" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "attributes" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Character" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "projectId" TEXT,
    "workspaceId" TEXT,
    "referenceAssetId" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "traits" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Character_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Voice" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "projectId" TEXT,
    "workspaceId" TEXT,
    "providerId" TEXT,
    "providerVoiceId" TEXT,
    "name" TEXT NOT NULL,
    "locale" TEXT,
    "config" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Voice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TemplateVersion" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "config" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TemplateVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelCapability" (
    "id" TEXT NOT NULL,
    "modelId" TEXT NOT NULL,
    "capability" TEXT NOT NULL,
    "constraints" JSONB NOT NULL DEFAULT '{}',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModelCapability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobAttempt" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "modelId" TEXT,
    "attemptNumber" INTEGER NOT NULL,
    "status" "JobAttemptStatus" NOT NULL DEFAULT 'RUNNING',
    "providerRequestId" TEXT,
    "errorCode" TEXT,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreditReservation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "jobId" TEXT,
    "amount" INTEGER NOT NULL,
    "status" "ReservationStatus" NOT NULL DEFAULT 'ACTIVE',
    "idempotencyKey" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "capturedAt" TIMESTAMP(3),
    "releasedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CreditReservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyVersion" (
    "id" TEXT NOT NULL,
    "policyKey" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,
    "effectiveAt" TIMESTAMP(3) NOT NULL,
    "retiredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PolicyVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PolicyAcceptance" (
    "id" TEXT NOT NULL,
    "policyVersionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "acceptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" TEXT,
    "userAgent" TEXT,

    CONSTRAINT "PolicyAcceptance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Folder_projectId_deletedAt_idx" ON "Folder"("projectId", "deletedAt");

-- CreateIndex
CREATE INDEX "Folder_workspaceId_deletedAt_idx" ON "Folder"("workspaceId", "deletedAt");

-- CreateIndex
CREATE INDEX "Folder_parentId_idx" ON "Folder"("parentId");

-- CreateIndex
CREATE UNIQUE INDEX "Folder_projectId_parentId_name_key" ON "Folder"("projectId", "parentId", "name");

-- CreateIndex
CREATE INDEX "Product_ownerId_deletedAt_idx" ON "Product"("ownerId", "deletedAt");

-- CreateIndex
CREATE INDEX "Product_projectId_deletedAt_idx" ON "Product"("projectId", "deletedAt");

-- CreateIndex
CREATE INDEX "Product_workspaceId_deletedAt_idx" ON "Product"("workspaceId", "deletedAt");

-- CreateIndex
CREATE INDEX "Character_ownerId_deletedAt_idx" ON "Character"("ownerId", "deletedAt");

-- CreateIndex
CREATE INDEX "Character_projectId_deletedAt_idx" ON "Character"("projectId", "deletedAt");

-- CreateIndex
CREATE INDEX "Character_workspaceId_deletedAt_idx" ON "Character"("workspaceId", "deletedAt");

-- CreateIndex
CREATE INDEX "Voice_ownerId_deletedAt_idx" ON "Voice"("ownerId", "deletedAt");

-- CreateIndex
CREATE INDEX "Voice_projectId_deletedAt_idx" ON "Voice"("projectId", "deletedAt");

-- CreateIndex
CREATE INDEX "Voice_workspaceId_deletedAt_idx" ON "Voice"("workspaceId", "deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Voice_providerId_providerVoiceId_key" ON "Voice"("providerId", "providerVoiceId");

-- CreateIndex
CREATE INDEX "TemplateVersion_templateId_createdAt_idx" ON "TemplateVersion"("templateId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "TemplateVersion_templateId_version_key" ON "TemplateVersion"("templateId", "version");

-- CreateIndex
CREATE INDEX "ModelCapability_capability_enabled_idx" ON "ModelCapability"("capability", "enabled");

-- CreateIndex
CREATE UNIQUE INDEX "ModelCapability_modelId_capability_key" ON "ModelCapability"("modelId", "capability");

-- CreateIndex
CREATE INDEX "JobAttempt_status_startedAt_idx" ON "JobAttempt"("status", "startedAt");

-- CreateIndex
CREATE INDEX "JobAttempt_modelId_status_idx" ON "JobAttempt"("modelId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "JobAttempt_jobId_attemptNumber_key" ON "JobAttempt"("jobId", "attemptNumber");

-- CreateIndex
CREATE UNIQUE INDEX "CreditReservation_idempotencyKey_key" ON "CreditReservation"("idempotencyKey");

-- CreateIndex
CREATE INDEX "CreditReservation_userId_status_expiresAt_idx" ON "CreditReservation"("userId", "status", "expiresAt");

-- CreateIndex
CREATE INDEX "CreditReservation_jobId_idx" ON "CreditReservation"("jobId");

-- CreateIndex
CREATE INDEX "CreditReservation_status_expiresAt_idx" ON "CreditReservation"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "PolicyVersion_policyKey_effectiveAt_idx" ON "PolicyVersion"("policyKey", "effectiveAt");

-- CreateIndex
CREATE UNIQUE INDEX "PolicyVersion_policyKey_version_key" ON "PolicyVersion"("policyKey", "version");

-- CreateIndex
CREATE INDEX "PolicyAcceptance_userId_acceptedAt_idx" ON "PolicyAcceptance"("userId", "acceptedAt");

-- CreateIndex
CREATE UNIQUE INDEX "PolicyAcceptance_policyVersionId_userId_key" ON "PolicyAcceptance"("policyVersionId", "userId");

-- CreateIndex
CREATE INDEX "Asset_folderId_deletedAt_idx" ON "Asset"("folderId", "deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ConsentRecord_userId_policyVersion_key" ON "ConsentRecord"("userId", "policyVersion");

-- CreateIndex
CREATE INDEX "CreditLedger_userId_createdAt_idx" ON "CreditLedger"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CreditLedger_reservationId_idx" ON "CreditLedger"("reservationId");

-- CreateIndex
CREATE INDEX "Job_status_scheduledFor_createdAt_idx" ON "Job"("status", "scheduledFor", "createdAt");

-- CreateIndex
CREATE INDEX "ModelPricingRule_modelId_capability_effectiveAt_idx" ON "ModelPricingRule"("modelId", "capability", "effectiveAt");

-- CreateIndex
CREATE UNIQUE INDEX "ModelPricingRule_modelId_capability_unit_effectiveAt_key" ON "ModelPricingRule"("modelId", "capability", "unit", "effectiveAt");

-- CreateIndex
CREATE INDEX "Subscription_gateway_gatewaySubscriptionId_idx" ON "Subscription"("gateway", "gatewaySubscriptionId");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_workspaceId_status_idx" ON "WorkspaceInvitation"("workspaceId", "status");

-- CreateIndex
CREATE INDEX "WorkspaceInvitation_email_status_idx" ON "WorkspaceInvitation"("email", "status");

-- AddForeignKey
ALTER TABLE "CreditReservation"
ADD CONSTRAINT "CreditReservation_amount_positive" CHECK ("amount" > 0),
ADD CONSTRAINT "CreditReservation_terminal_timestamps" CHECK (
  ("status" = 'CAPTURED' AND "capturedAt" IS NOT NULL AND "releasedAt" IS NULL)
  OR ("status" IN ('RELEASED', 'EXPIRED') AND "releasedAt" IS NOT NULL AND "capturedAt" IS NULL)
  OR ("status" = 'ACTIVE' AND "capturedAt" IS NULL AND "releasedAt" IS NULL)
);

ALTER TABLE "CreditLedger"
ADD CONSTRAINT "CreditLedger_balance_nonnegative" CHECK ("balanceAfter" >= 0);

ALTER TABLE "ProviderModel"
ADD CONSTRAINT "ProviderModel_creditCost_nonnegative" CHECK ("creditCost" >= 0);

ALTER TABLE "SubscriptionPlan"
ADD CONSTRAINT "SubscriptionPlan_amounts_nonnegative" CHECK (
  "monthlyCredits" >= 0 AND "priceMinor" >= 0 AND
  "annualCredits" >= 0 AND "annualPriceMinor" >= 0
);

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_amount_positive" CHECK ("amountMinor" > 0);

ALTER TABLE "Refund"
ADD CONSTRAINT "Refund_amount_positive" CHECK ("amountMinor" > 0);

ALTER TABLE "Invoice"
ADD CONSTRAINT "Invoice_amount_nonnegative" CHECK ("amountMinor" >= 0 AND "taxMinor" >= 0);

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "Folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreditLedger" ADD CONSTRAINT "CreditLedger_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "CreditReservation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelPricingRule" ADD CONSTRAINT "ModelPricingRule_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "ProviderModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Folder" ADD CONSTRAINT "Folder_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Folder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_imageAssetId_fkey" FOREIGN KEY ("imageAssetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_referenceAssetId_fkey" FOREIGN KEY ("referenceAssetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voice" ADD CONSTRAINT "Voice_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voice" ADD CONSTRAINT "Voice_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voice" ADD CONSTRAINT "Voice_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Voice" ADD CONSTRAINT "Voice_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemplateVersion" ADD CONSTRAINT "TemplateVersion_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "Template"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModelCapability" ADD CONSTRAINT "ModelCapability_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "ProviderModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobAttempt" ADD CONSTRAINT "JobAttempt_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobAttempt" ADD CONSTRAINT "JobAttempt_modelId_fkey" FOREIGN KEY ("modelId") REFERENCES "ProviderModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreditReservation" ADD CONSTRAINT "CreditReservation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreditReservation" ADD CONSTRAINT "CreditReservation_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyAcceptance" ADD CONSTRAINT "PolicyAcceptance_policyVersionId_fkey" FOREIGN KEY ("policyVersionId") REFERENCES "PolicyVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PolicyAcceptance" ADD CONSTRAINT "PolicyAcceptance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
