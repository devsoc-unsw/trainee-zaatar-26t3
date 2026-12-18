-- CreateEnum
CREATE TYPE "PreferenceType" AS ENUM ('colead', 'team');

-- AlterTable
ALTER TABLE "cohort_members" ADD COLUMN     "team_id" TEXT;

-- CreateTable
CREATE TABLE "teams" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "cohort_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "teams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preferences" (
    "type" "PreferenceType" NOT NULL,
    "rank" INTEGER NOT NULL,
    "cohort_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "picked_user_id" TEXT,
    "picked_team_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "preferences_pkey" PRIMARY KEY ("cohort_id","user_id","type","rank")
);

-- CreateIndex
CREATE INDEX "teams_cohort_id_idx" ON "teams"("cohort_id");

-- CreateIndex
CREATE INDEX "preferences_cohort_id_picked_user_id_idx" ON "preferences"("cohort_id", "picked_user_id");

-- CreateIndex
CREATE INDEX "preferences_picked_team_id_idx" ON "preferences"("picked_team_id");

-- CreateIndex
CREATE UNIQUE INDEX "preferences_cohort_id_user_id_type_picked_user_id_key" ON "preferences"("cohort_id", "user_id", "type", "picked_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "preferences_cohort_id_user_id_type_picked_team_id_key" ON "preferences"("cohort_id", "user_id", "type", "picked_team_id");

-- AddForeignKey
ALTER TABLE "cohort_members" ADD CONSTRAINT "cohort_members_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teams" ADD CONSTRAINT "teams_cohort_id_fkey" FOREIGN KEY ("cohort_id") REFERENCES "cohorts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preferences" ADD CONSTRAINT "preferences_cohort_id_user_id_fkey" FOREIGN KEY ("cohort_id", "user_id") REFERENCES "cohort_members"("cohort_id", "user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preferences" ADD CONSTRAINT "preferences_cohort_id_picked_user_id_fkey" FOREIGN KEY ("cohort_id", "picked_user_id") REFERENCES "cohort_members"("cohort_id", "user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preferences" ADD CONSTRAINT "preferences_picked_team_id_fkey" FOREIGN KEY ("picked_team_id") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
