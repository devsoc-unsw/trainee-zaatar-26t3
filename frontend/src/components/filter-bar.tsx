import { ChevronDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ReactNode } from "react";
import type { FilterOptions, Filters } from "@/lib/filters";
import { NO_FILTERS } from "@/lib/filters";
import type { CohortRole } from "@backend/generated/prisma/enums";

type FilterBarProps = {
  filters: Filters;
  options: FilterOptions;
  onChange: (filters: Filters) => void;
};

const ROLE_OPTIONS: { value: CohortRole; label: string }[] = [
  { value: "trainee", label: "Trainees" },
  { value: "lead", label: "Leads" },
];

// A dropdown with room around its text and our own arrow instead of the browser's
function FilterSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-input text-ink focus-visible:border-panel-border h-10 appearance-none rounded-md border bg-transparent pr-10 pl-4 text-sm focus-visible:outline-none"
      >
        {children}
      </select>
      <ChevronDown className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
    </div>
  );
}

export function FilterBar({ filters, options, onChange }: FilterBarProps) {
  const hasFilters = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  return (
    <div className="border-panel-border shadow-panel flex items-center gap-4 rounded-3xl border-2 bg-white p-4">
      <div className="relative flex-1">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
          placeholder="Search all, or try name: Jane Doe"
          className="text-ink focus-visible:border-panel-border h-10 pl-9 shadow-none focus-visible:ring-0"
        />
      </div>

      <FilterSelect
        value={filters.role}
        onChange={(role) =>
          onChange({ ...filters, role: role as Filters["role"] })
        }
      >
        <option value="all">Any role</option>
        {ROLE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        value={filters.year}
        onChange={(year) => onChange({ ...filters, year })}
      >
        <option value="">Any year</option>
        {options.years.map((year) => (
          <option key={year} value={year}>
            Year {year}
          </option>
        ))}
      </FilterSelect>

      {/* Always shown, greyed out until there's something to clear */}
      <Button
        variant="ghost"
        disabled={!hasFilters}
        onClick={() => onChange(NO_FILTERS)}
        className="text-muted-foreground"
      >
        Clear
      </Button>
    </div>
  );
}
