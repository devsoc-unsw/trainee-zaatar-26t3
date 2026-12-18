import { createFileRoute } from "@tanstack/react-router";
import {
  membersQueryOptions,
  SAMPLE_ME_ID,
  SAMPLE_PHASE,
} from "@/queries/members";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { isPickable, PreferenceRound } from "@/lib/preferences";
import type { CohortMember } from "@/types/members";
import type { CohortRole } from "@backend/generated/prisma/enums";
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

  // TODO: replace with the real cohort phase and the signed-in member
  const phase = SAMPLE_PHASE;
  const me = members.find((member) => member.id === SAMPLE_ME_ID)!;

  // TODO: add setFilters once the filter bar is built
  const [filters] = useState<Filters>({ search: "", role: "all" });
  // Ranked ids of the picked members, rank 1 first
  const [picks, setPicks] = useState<string[]>([]);
  // The member whose profile is open, or null when the dialog is closed
  const [openMemberId, setOpenMemberId] = useState<string | null>(null);
  // The member currently being dragged, or null when nothing is
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // A drag only starts after the pointer moves 5px, so a plain click still opens the profile
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  // Remove a pick; everyone below it moves up a rank
  const handleRemovePick = (id: string) => {
    setPicks(picks.filter((pickId) => pickId !== id));
  };

  const round = PreferenceRound(phase, me.role);
  const visibleMembers = members.filter((member) =>
    matchesFilters(member, filters),
  );

  // What the bar shows: each pick's id with the member's name
  const pickedItems: PickItem[] = picks.map((id) => {
    const member = members.find((m) => m.id === id)!;
    return { id, label: member.user.name };
  });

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

  // The picks as last submitted, or null if never submitted
  const [submittedPicks, setSubmittedPicks] = useState<string[] | null>(null);

  // TODO: send to POST/PUT /preferences/coleads, and only update once it succeeds
  const handleSubmit = () => {
    setSubmittedPicks(picks);
  };

  const submitState = getSubmitState(picks, submittedPicks);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* TODO: filter bar */}
          <div className="border-panel-border shadow-panel rounded-3xl border-2 bg-white p-4">
            filter bar
          </div>

          {/* Only the cards scroll, the filter bar and preferences bar stay in place */}
          <section className="grid flex-1 grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] content-start gap-4 overflow-y-auto">
            {visibleMembers.map((member) => {
              const pickable = isPickable(member, me, round);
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
            onSubmit={handleSubmit}
            error={null}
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
