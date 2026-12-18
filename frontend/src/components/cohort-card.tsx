import type { Cohort, CohortPhase } from "@/types/cohorts.ts";
import { Card, CardContent, CardHeader } from "@/components/ui/card.tsx";
import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge.tsx";

type Props = {
  cohort: Cohort;
};

const badgeLabels: Record<CohortPhase, [string, string]> = {
  CREATED: ["Lead Preferences Closed", "bg-orange-600"],
  LEADS_CLOSED: ["Lead Preferences Closed", "bg-orange-600"],
  LEADS_OPEN: ["Lead Preferences Open", "bg-blue-700"],
  LEADS_RELEASED: ["Lead Pairings Released", ""],
  TEAMS_OPEN: ["Team Preferences Open", "bg-blue-700"],
  TEAMS_CLOSE: ["Team Preferences Closed", "bg-orange-600"],
  TEAMS_RELEASED_LEADS: ["Teams Released (Leads)", ""],
  TEAMS_RELEASED: ["Teams Released", ""],
};

function getCohortPhaseBadge(phase: CohortPhase) {
  // Get badge label
  const [label, variant] = badgeLabels[phase];
  return (
    <Badge variant="default" className={variant}>
      {label}
    </Badge>
  );
}

export function CohortCard({ cohort }: Props) {
  return (
    <Link
      to="/cohorts/$cohortId"
      params={{ cohortId: cohort.id }}
      className="group block outline-none"
    >
      <Card className="group-focus-visible:border-ring group-focus-visible:ring-ring/50 w-full shrink-0 gap-3 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-md group-focus-visible:ring-3">
        <CardHeader>
          <h3 className="text-xl font-bold">{cohort.name}</h3>
          {getCohortPhaseBadge(cohort.phase)}
        </CardHeader>
        <CardContent>
          <div>{cohort.description}</div>
        </CardContent>
      </Card>
    </Link>
  );
}
