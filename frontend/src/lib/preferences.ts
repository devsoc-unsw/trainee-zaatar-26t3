import type { CohortMember } from "@/types/members";
import type { CohortRole, CohortPhase, PreferenceType } from "../../../backend/generated/prisma/enums";

// Which preference round this member can submit right now, or null for none
export function PreferenceRound(phase: CohortPhase, role: CohortRole): PreferenceType | null {
  if (phase === "LEADS_OPEN" && role === "lead") {
    return "colead";
  }
  if (phase === "TEAMS_OPEN") {
    return "team";
  }
  return null;
}

// Whether the user can drag this member into the bar this round
export function isPickable(member: CohortMember, current_user: CohortMember, round: PreferenceType | null): boolean {
  if (round === null || member.id === current_user.id) {
    return false;
  }
  if (round === "colead") {
    return member.role === "lead";
  }
  if (current_user.role === "lead") {
    return member.role === "trainee";
  }
  return false;
}

// TODO: add teams validation when team routes are completed