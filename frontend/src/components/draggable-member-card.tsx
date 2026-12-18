import { useDraggable } from "@dnd-kit/core";
import { MemberCard } from "@/components/member-card";
import type { CohortMember } from "@/types/members";

type DraggableMemberCardProps = {
  member: CohortMember;
  dimmed: boolean;
  // already in the preferences bar
  picked: boolean;
  // Not dimmed and not already in preference bar
  draggable: boolean;
  onOpenProfile: () => void;
};

export function DraggableMemberCard({
  member,
  dimmed,
  picked,
  draggable,
  onOpenProfile,
}: DraggableMemberCardProps) {
  // We store the member's id when dragging it to the bar
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id: member.id,
    disabled: !draggable,
  });

  let className = "";
  if (isDragging) {
    // Fade the original while its copy is being dragged
    className = "opacity-30";
  }

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={className}>
      <MemberCard
        member={member}
        dimmed={dimmed}
        picked={picked}
        onOpenProfile={onOpenProfile}
      />
    </div>
  );
}
