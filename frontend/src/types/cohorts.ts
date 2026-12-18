/**
 * The various phases a cohort can be in.
 */
export type CohortPhase =
  | "CREATED"
  | "LEADS_OPEN"
  | "LEADS_CLOSED"
  | "LEADS_RELEASED"
  | "TEAMS_OPEN"
  | "TEAMS_CLOSE"
  | "TEAMS_RELEASED_LEADS"
  | "TEAMS_RELEASED";

/**
 * The type used to represent a cohort, returned by GET /cohorts/:cohortId and GET /users/:userId/cohorts
 */
export type Cohort = {
  id: string;
  phase: CohortPhase;
  name: string;
  description: string | null;
  createdAt: string;
};
