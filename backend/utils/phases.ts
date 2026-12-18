import { CohortPhase } from "../generated/prisma/enums";

/**
 * An array of all possible cohort phases, in order.
 */
const ORDERED_PHASES = Object.values(CohortPhase);

/**
 * Get the next phase for a cohort, given its current phase.
 * @param current The current phase of the cohort.
 */
export function getNextPhase(current: CohortPhase): CohortPhase | null {
  const phaseIndex = ORDERED_PHASES.indexOf(current);
  return phaseIndex < ORDERED_PHASES.length - 1
    ? ORDERED_PHASES[phaseIndex + 1]
    : null;
}
