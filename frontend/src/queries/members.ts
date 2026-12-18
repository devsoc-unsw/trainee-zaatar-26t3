import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { CohortMember, FullProfile } from "@/types/members";

export const membersQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: ["cohorts", cohortId, "members"],
    queryFn: () => apiFetch<CohortMember[]>(`/cohorts/${cohortId}/members`),
  });

export const memberProfileQueryOptions = (cohortId: string, memberId: string) =>
  queryOptions({
    queryKey: ["cohorts", cohortId, "members", memberId, "profile"],
    queryFn: () =>
      apiFetch<FullProfile>(`/cohorts/${cohortId}/members/${memberId}/profile`),
  });
