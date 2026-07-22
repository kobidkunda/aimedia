CREATE TABLE "ProductAdDraft" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "workspaceId" TEXT,
    "payload" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductAdDraft_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductAdDraft_projectId_key" ON "ProductAdDraft"("projectId");
CREATE INDEX "ProductAdDraft_ownerId_updatedAt_idx" ON "ProductAdDraft"("ownerId", "updatedAt");
CREATE INDEX "ProductAdDraft_workspaceId_updatedAt_idx" ON "ProductAdDraft"("workspaceId", "updatedAt");

ALTER TABLE "ProductAdDraft"
ADD CONSTRAINT "ProductAdDraft_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductAdDraft"
ADD CONSTRAINT "ProductAdDraft_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProductAdDraft"
ADD CONSTRAINT "ProductAdDraft_workspaceId_fkey"
FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE SET NULL ON UPDATE CASCADE;
