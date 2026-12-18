import type { User as BackendUser } from "@backend/models/user";
import type { CohortRole } from "@backend/generated/prisma/enums";

/**
 * A member of a cohort, returned by GET /cohorts/:cohortId/members
 */
export type CohortMember = {
  id: string;
  role: CohortRole;
  user: User;
  isCohortOnboarded: boolean;
};

/**
 * A member's full cohort profile, returned by GET /cohorts/:cohortId/members/:memberId/profile
 */
export type FullProfile = {
  id: string;
  role: CohortRole;
  user: User;
  focus: string;
  timeline: string;
  ideas: string[];
  site: string | null;
};

/**
 * Extend user as model User doesn't include image yet
 * TODO: remove once model does
 */
export type User = BackendUser & {
  image: string | null; // Discord profile picture, set by Better Auth on sign-in
};
