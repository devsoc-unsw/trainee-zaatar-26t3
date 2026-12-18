import type { PreferenceType } from "../../../../backend/generated/prisma/enums";

type PreferencesBarProps = {
  round: PreferenceType;
  // ids are ranked with index 0 being rank 1
  picks: string[]; 
};

export function PreferencesBar({ round, picks }: PreferencesBarProps) {
  let title: string;
  if (round === "colead") {
    title = "Co-lead preferences";
  } else {
    title = "Team preferences";
  }

  let emptyMessage: string;
  if (round === "colead") {
    emptyMessage = "Drag leads here to rank them.";
  } else {
    emptyMessage = "Drag cards here to rank them.";
  }

  return (
    <aside className="w-72 shrink-0 rounded-2xl border bg-white p-4">
      <h2 className="font-semibold">{title}</h2>
      {picks.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">{emptyMessage}</p>
      )}
    </aside>
  );
}
