/*
  Warnings:

  - The primary key for the `cohort_member_profiles` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `cohort_member_profiles` table. All the data in the column will be lost.
  - You are about to drop the column `member_id` on the `cohort_member_profiles` table. All the data in the column will be lost.
  - The primary key for the `cohort_members` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `cohort_members` table. All the data in the column will be lost.
  - Added the required column `cohort_id` to the `cohort_member_profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `cohort_member_profiles` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "cohort_member_profiles" DROP CONSTRAINT "cohort_member_profiles_member_id_fkey";

-- DropIndex
DROP INDEX "cohort_member_profiles_member_id_key";

-- DropIndex
DROP INDEX "cohort_members_cohort_id_user_id_key";

-- AlterTable
ALTER TABLE "cohort_member_profiles" DROP CONSTRAINT "cohort_member_profiles_pkey",
DROP COLUMN "id",
DROP COLUMN "member_id",
ADD COLUMN     "cohort_id" TEXT NOT NULL,
ADD COLUMN     "user_id" TEXT NOT NULL,
ADD CONSTRAINT "cohort_member_profiles_pkey" PRIMARY KEY ("cohort_id", "user_id");

-- AlterTable
ALTER TABLE "cohort_members" DROP CONSTRAINT "cohort_members_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "cohort_members_pkey" PRIMARY KEY ("cohort_id", "user_id");

-- AddForeignKey
ALTER TABLE "cohort_member_profiles" ADD CONSTRAINT "cohort_member_profiles_cohort_id_user_id_fkey" FOREIGN KEY ("cohort_id", "user_id") REFERENCES "cohort_members"("cohort_id", "user_id") ON DELETE CASCADE ON UPDATE CASCADE;
