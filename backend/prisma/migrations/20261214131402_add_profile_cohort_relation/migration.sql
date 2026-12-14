-- AddForeignKey
ALTER TABLE "cohort_member_profiles" ADD CONSTRAINT "cohort_member_profiles_cohort_id_fkey" FOREIGN KEY ("cohort_id") REFERENCES "cohorts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
