import { createFileRoute } from "@tanstack/react-router";
import { membersQueryOptions } from "@/queries/members";
import { useState } from "react";
import { isPickable, preferenceRound } from "@/lib/preferences";
import { MemberCard } from "@/components/member-card";
import { ProfileDialog } from "@/components/profile-dialog";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { DraggableMemberCard } from "@/components/draggable-member-card";
import {
  PreferencesBar,
  PREFERENCES_BAR_ID,
} from "@/components/preferences-bar";
import type { PickItem, SubmitState } from "@/components/preferences-bar";
import { FilterBar } from "@/components/filter-bar";
import { filterOptions, matchesFilters, NO_FILTERS } from "@/lib/filters";
import type { Filters } from "@/lib/filters";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { cohortQueryOptions } from "@/queries/cohorts";
import { savedPicksQueryOptions, submitPicks } from "@/queries/preferences";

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

// Compare the current picks with what was last submitted (null means never submitted)
function getSubmitState(
  picks: string[],
  submittedPicks: string[] | null,
): SubmitState {
  if (picks.length === 0) {
    return "empty";
  }
  if (submittedPicks === null) {
    return "unsubmitted";
  }
  // Same people in the same order counts as saved
  const sameOrder =
    picks.length === submittedPicks.length &&
    picks.every((id, index) => id === submittedPicks[index]);
  if (sameOrder) {
    return "saved";
  }
  return "changed";
}

function Members() {
  const { cohortId } = Route.useParams();
  const { data: members } = useSuspenseQuery(membersQueryOptions(cohortId));
  const { data: cohort } = useSuspenseQuery(cohortQueryOptions(cohortId));
  // The signed-in user, loaded by _authed before this page renders
  const { user } = Route.useRouteContext();

  // The signed-in user's membership in this cohort
  const me = members.find((member) => member.id === user.id);
  const round = me ? preferenceRound(cohort.phase, me.role) : null;

  // What they last submitted this round (null = never)
  const { data: submittedPicks } = useSuspenseQuery(
    savedPicksQueryOptions(cohortId, round),
  );

  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  // Ranked ids of the picked members, rank 1 first
  const [picks, setPicks] = useState<string[]>(submittedPicks ?? []);
  // The member whose profile is open, or null when the dialog is closed
  const [openMemberId, setOpenMemberId] = useState<string | null>(null);
  // The member currently being dragged, or null when nothing is
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: () =>
      submitPicks(cohortId, round!, picks, submittedPicks !== null),
    // Once saved, remember these as the submitted picks, so the button shows "Saved"
    onSuccess: () => {
      queryClient.setQueryData(
        savedPicksQueryOptions(cohortId, round).queryKey,
        picks,
      );
    },
  });

  let submitState = getSubmitState(picks, submittedPicks);
  if (submitMutation.isPending) {
    submitState = "saving";
  }

  // A drag only starts after the pointer moves 5px, so a plain click still opens the profile
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  // Remove a pick; everyone below it moves up a rank
  const handleRemovePick = (id: string) => {
    setPicks(picks.filter((pickId) => pickId !== id));
  };

  const visibleMembers = members.filter((member) =>
    matchesFilters(member, filters),
  );
  // Dropdown choices, worked out from everyone in the cohort
  const options = filterOptions(members);

  // What the bar shows: each pick's id with the member's name
  // (skips picks of anyone no longer in the members list)
  const pickedItems: PickItem[] = [];
  for (const id of picks) {
    const member = members.find((m) => m.id === id);
    if (member) {
      pickedItems.push({ id, label: member.user.name });
    }
  }

  const draggingMember = members.find((member) => member.id === draggingId);

  const handleDragStart = (event: DragStartEvent) => {
    setDraggingId(String(event.active.id));
  };

  // Dropped on the bar: add to the end of the picks (lowest rank so far)
  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingId(null);
    const id = String(event.active.id);
    if (event.over?.id === PREFERENCES_BAR_ID && !picks.includes(id)) {
      setPicks([...picks, id]);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <FilterBar
            filters={filters}
            options={options}
            onChange={setFilters}
          />

          {/* Only the cards scroll, the filter bar and preferences bar stay in place */}
          <section className="grid flex-1 grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] content-start gap-4 overflow-y-auto">
            {visibleMembers.map((member) => {
              let pickable = false;
              if (me) {
                pickable = isPickable(member, me, round);
              }
              const picked = picks.includes(member.id);
              return (
                <DraggableMemberCard
                  key={member.id}
                  member={member}
                  dimmed={round !== null && !pickable}
                  picked={picked}
                  draggable={pickable && !picked}
                  onOpenProfile={() => setOpenMemberId(member.id)}
                />
              );
            })}
          </section>
        </div>

        {round !== null && (
          <PreferencesBar
            round={round}
            items={pickedItems}
            onRemove={handleRemovePick}
            submitState={submitState}
            onSubmit={() => submitMutation.mutate()}
            error={submitMutation.error?.message ?? null}
          />
        )}
      </div>

      {/* The copy that follows the pointer while dragging, drawn above everything */}
      <DragOverlay>
        {draggingMember && (
          <MemberCard
            member={draggingMember}
            dimmed={false}
            picked={false}
            onOpenProfile={() => {}}
          />
        )}
      </DragOverlay>

      <ProfileDialog
        cohortId={cohortId}
        memberId={openMemberId}
        onClose={() => setOpenMemberId(null)}
      />
    </DndContext>
  );
}
