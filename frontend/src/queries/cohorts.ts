import { queryOptions } from "@tanstack/react-query";
import type { Cohort } from "@backend/models/cohort";

// Only the fields the nav uses for now
type CohortSummary = Pick<Cohort, "id" | "name">;

export const cohortQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: ["cohorts", cohortId],
    // TODO: replace with GET /cohorts/:cohortId
    queryFn: async (): Promise<CohortSummary> => ({
      id: cohortId,
      name: "26T1",
    }),
  });
