import { queryOptions } from "@tanstack/react-query";
import type { PreferenceType } from "@backend/generated/prisma/enums";
import { apiFetch } from "@/lib/api";

// The URL part for each round
function roundPath(round: PreferenceType): string {
  if (round === "colead") {
    return "coleads";
  }
  return "teams";
}

// The signed-in member's submitted picks for this round, or null if never submitted
// (or if there's no round open for them)
export const savedPicksQueryOptions = (
  cohortId: string,
  round: PreferenceType | null,
) =>
  queryOptions({
    queryKey: ["cohorts", cohortId, "preferences", round],
    queryFn: async (): Promise<string[] | null> => {
      if (round === null) {
        return null;
      }
      const saved = await apiFetch<{ preferences: string[] }>(
        `/cohorts/${cohortId}/preferences/${roundPath(round)}`,
      );
      if (saved.preferences.length === 0) {
        return null;
      }
      return saved.preferences;
    },
  });

// First submit is a POST, later ones replace the list with a PUT (POST twice gives a 409)
export async function submitPicks(
  cohortId: string,
  round: PreferenceType,
  picks: string[],
  submittedBefore: boolean,
): Promise<void> {
  let method = "POST";
  if (submittedBefore) {
    method = "PUT";
  }
  await apiFetch(`/cohorts/${cohortId}/preferences/${roundPath(round)}`, {
    method,
    body: JSON.stringify({ preferences: picks }),
  });
}
