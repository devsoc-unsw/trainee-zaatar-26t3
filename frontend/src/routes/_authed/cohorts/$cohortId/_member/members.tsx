import { createFileRoute } from "@tanstack/react-router";
import { membersQueryOptions, SAMPLE_ME_ID, SAMPLE_PHASE } from "@/queries/members";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { isPickable, PreferenceRound } from "@/lib/preferences";
import type { CohortMember } from "@/types/members";
import type { CohortRole } from "@backend/generated/prisma/enums";
import { MemberCard } from "@/components/member-card";
import { ProfileDialog } from "@/components/profile-dialog";
import { PreferencesBar } from "@/components/preferences-bar";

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

// Filter search, can add degree and yr 
type Filters = { search: string; role: "all" | CohortRole };

function matchesFilters(member: CohortMember, filters: Filters): boolean {
  if (filters.role !== "all" && member.role !== filters.role) {
    return false;
  }
  return member.user.name.toLowerCase().includes(filters.search.toLowerCase());
}

function Members() {
  const { cohortId } = Route.useParams();
  const { data: members } = useSuspenseQuery(membersQueryOptions(cohortId));

  // TODO: replace with the real cohort phase and the signed-in member
  const phase = SAMPLE_PHASE;
  const me = members.find((member) => member.id === SAMPLE_ME_ID)!;

  // TODO: add setFilters once filter logic is done, and setPicks when dragging is added
  const [filters] = useState<Filters>({ search: "", role: "all" });
  const [picks] = useState<string[]>([]);
  const [openMemberId, setOpenMemberId] = useState<string | null>(null);

  const round = PreferenceRound(phase, me.role);
  const visibleMembers = members.filter((member) => matchesFilters(member, filters));

  return (
    <div className="flex h-full gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {/* TODO: filter bar */}
        <div className="rounded-2xl border bg-white p-4">filter bar</div>

        {/* Only the cards scroll, the filter bar and preferences bar stay in place */}
        <section className="grid flex-1 content-start gap-4 overflow-y-auto grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
          {visibleMembers.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              dimmed={round !== null && !isPickable(member, me, round)}
              onOpenProfile={() => setOpenMemberId(member.id)}
            />
          ))}
        </section>
      </div>

      {round !== null && <PreferencesBar round={round} picks={picks} />}

      <ProfileDialog
        cohortId={cohortId}
        memberId={openMemberId}
        onClose={() => setOpenMemberId(null)}
      />
    </div>
  );
}
