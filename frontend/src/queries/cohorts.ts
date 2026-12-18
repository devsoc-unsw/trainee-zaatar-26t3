import { queryOptions } from "@tanstack/react-query";
import type { Cohort } from "@backend/models/cohort";
import { apiFetch } from "@/lib/api";

export const cohortQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: ["cohorts", cohortId],
    queryFn: () => apiFetch<Cohort>(`/cohorts/${cohortId}`),
  });
  