import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Each field has its own colour so users can compare from the getgo
const TAG_COLOURS = {
  lead: "bg-tag-lead",
  trainee: "bg-tag-trainee",
  year: "bg-tag-year",
  degree: "bg-tag-degree",
};

type TagProps = {
  field: keyof typeof TAG_COLOURS;
  children: ReactNode;
};

export function Tag({ field, children }: TagProps) {
  return (
    <span
      className={cn(
        "text-foreground rounded-full px-3 py-0.5 text-xs",
        TAG_COLOURS[field],
      )}
    >
      {children}
    </span>
  );
}
