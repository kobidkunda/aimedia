-- AlterTable
ALTER TABLE "WorkspaceMember" ADD COLUMN "revokedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "SecurityRole"
ADD COLUMN "authorizationVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "SecurityPermission"
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "SecurityRole" ALTER COLUMN "updatedAt" DROP DEFAULT;
ALTER TABLE "SecurityPermission" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "WorkspaceMember_workspaceId_userId_revokedAt_idx" ON "WorkspaceMember"("workspaceId", "userId", "revokedAt");
