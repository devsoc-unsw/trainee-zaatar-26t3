import type { CohortMember } from "@/types/members";
import type {
  CohortRole,
  CohortPhase,
  PreferenceType,
} from "@backend/generated/prisma/enums";

// Which preference round this member can submit right now, or null for none
export function PreferenceRound(
  phase: CohortPhase,
  role: CohortRole,
): PreferenceType | null {
  if (phase === "LEADS_OPEN" && role === "lead") {
    return "colead";
  }
  if (phase === "TEAMS_OPEN") {
    return "team";
  }
  return null;
}

// Whether the user can drag this member into the bar this round
export function isPickable(
  member: CohortMember,
  currentUser: CohortMember,
  round: PreferenceType | null,
): boolean {
  if (round === null || member.id === currentUser.id) {
    return false;
  }
  if (round === "colead") {
    return member.role === "lead";
  }
  if (round === "team") {
    return currentUser.role === "lead" && member.role === "trainee";
  }
  return false;
}

// TODO: add check for trainees picking teams when team routes are completed
