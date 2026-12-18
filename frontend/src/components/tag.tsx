import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Each field has its own colour so users can compare from the getgo
const TAG_COLOURS = {
  lead: "bg-tag-lead text-tag-lead-text",
  trainee: "bg-tag-trainee text-tag-trainee-text",
  year: "bg-tag-year text-tag-year-text",
  degree: "bg-tag-degree text-tag-degree-text",
};

type TagProps = {
  field: keyof typeof TAG_COLOURS;
  children: ReactNode;
};

export function Tag({ field, children }: TagProps) {
  return (
    <span
      className={cn(
        "rounded-md px-2 py-0.5 text-xs font-medium",
        TAG_COLOURS[field],
      )}
    >
      {" "}
      {children}
    </span>
  );
}
