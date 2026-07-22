-- CreateEnum
CREATE TYPE "JobRoutingMode" AS ENUM ('AI_ONLY', 'HUMAN_ONLY', 'AI_FALLBACK_TO_HUMAN', 'AI_WITH_HUMAN_REVIEW');

-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "routingMode" "JobRoutingMode" NOT NULL DEFAULT 'AI_ONLY',
ADD COLUMN     "routingStatus" TEXT,
ADD COLUMN     "humanNotes" TEXT;
