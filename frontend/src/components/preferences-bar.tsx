import type { PreferenceType } from "@backend/generated/prisma/enums";
import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

// Once member is picked, we store member's id, and the text to show (their name).
export type PickItem = { id: string; label: string };

type PreferencesBarProps = {
  round: PreferenceType;
  // Ranked picks
  items: PickItem[];
  // Remove a preference from the bar
  onRemove: (id: string) => void;
};

// The name the drag and drop kit uses for the bar, so the members page knows when a card was dropped on it.
export const PREFERENCES_BAR_ID = "preferences-bar";

export function PreferencesBar({
  round,
  items,
  onRemove,
}: PreferencesBarProps) {
  // useDroppable makes an element a drop area and returns
  // - setNodeRef: used to say the attached element is the drop area
  // - isOver: true while a dragged card is hovering over it
  const { setNodeRef, isOver } = useDroppable({ id: PREFERENCES_BAR_ID });

  let title: string;
  if (round === "colead") {
    title = "Co-lead preferences";
  } else {
    title = "Team preferences";
  }

  let className =
    "flex w-72 shrink-0 flex-col gap-3 rounded-3xl border-2 border-panel-border bg-white p-4 shadow-panel transition";
  if (isOver) {
    // Highlight the bar while a card hovers over it
    className = cn(className, "border-selected");
  }

  return (
    <aside ref={setNodeRef} className={className}>
      <h2 className="font-semibold">{title}</h2>

      <ol className="flex flex-col gap-2">
        {/* One row per pick: its rank number, then the member's name (item.label) */}
        {items.map((item, index) => (
          <li key={item.id} className="flex items-center gap-2">
            <span className="w-6 text-right text-sm font-semibold">
              {index + 1}.
            </span>
            <div className="border-selected flex flex-1 items-center justify-between rounded-xl border-2 bg-white px-3 py-2 text-sm">
              {item.label}
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.label}`}
                className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-full p-0.5"
              >
                <X className="size-4" />
              </button>
            </div>
          </li>
        ))}

        {/* The next empty slot, where a dropped card will go */}
        <li className="flex items-center gap-2">
          <span className="text-muted-foreground w-6 text-right text-sm font-semibold">
            {items.length + 1}.
          </span>
          <div className="border-panel-border text-muted-foreground flex-1 rounded-xl border-2 border-dashed px-3 py-2 text-sm">
            Drag here
          </div>
        </li>
      </ol>
    </aside>
  );
}
