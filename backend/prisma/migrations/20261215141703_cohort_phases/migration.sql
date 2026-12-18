-- CreateEnum
CREATE TYPE "CohortPhase" AS ENUM ('created', 'leads_open', 'leads_closed', 'leads_released', 'teams_open', 'teams_close', 'teams_released_leads', 'teams_released');

-- AlterTable
ALTER TABLE "cohorts" ADD COLUMN     "phase" "CohortPhase" NOT NULL DEFAULT 'created';
