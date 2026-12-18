import { createFileRoute } from "@tanstack/react-router";
import { membersQueryOptions } from "@/queries/members";
import type { CohortMember } from "@/types/members";
import type { CohortRole } from "../../../../../../../backend/generated/prisma/enums";

export const Route = createFileRoute(
  "/_authed/cohorts/$cohortId/_member/members",
)({
  // Load the members before the page renders
  loader: ({ context, params }) => {
    return context.queryClient.ensureQueryData(
      membersQueryOptions(params.cohortId),
    );
  },
  component: Members,
});

// Filter search, can add degree and year
type Filters = { search: string; role: "all" | CohortRole };

function matchesFilters(member: CohortMember, filters: Filters): boolean {
  if (filters.role !== "all" && member.role !== filters.role) {
    return false;
  }
  return member.user.name.toLowerCase().includes(filters.search.toLowerCase());
}

function Members() {
  return (
    <div >
      members
    </div>
  );
}
