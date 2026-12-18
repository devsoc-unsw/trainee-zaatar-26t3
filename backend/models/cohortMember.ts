import { z } from "zod";
import type { User } from "./user";

/**
 * The type used to represent a cohort member, returned by
 * GET /cohorts/:cohortId/members/:memberId and GET /cohorts/:cohortId/members as an array
 */
export type CohortMember = {
  id: string;
  role: "lead" | "trainee";
  user: User;
  isCohortOnboarded: boolean;
};

/**
 * The type used to represent a cohort member's full profile, their account profile is nested in user
 * Returned by GET /cohorts/:cohortId/members/:memberId/profile
 * memberId is the member's user id
 *
 */
export type FullProfile = {
  id: string;
  role: "lead" | "trainee";
  user: User;
  focus: string;
  timeline: string;
  ideas: string[];
  site: string | null;
};

/**
 * The Zod type used to create a cohort member profile, taken in by POST /cohorts/:cohortId/members/:memberId/onboarding
 */
export const createCohortProfileSchema = z.strictObject({
  focus: z.string().trim().min(1).max(100),
  timeline: z.string().trim().min(1).max(100),
  ideas: z.array(z.string().trim().min(1).max(100)).max(5),
  site: z.url().nullable().optional(),
});

/**
 * The type used to crete a cohort member profile, taken in by POST /cohorts/:cohortId/members/:memberId/onboarding
 */
export type CreateCohortProfile = z.infer<typeof createCohortProfileSchema>;

/**
 * The Zod type used to update a cohort member profile, taken in by PATCH /cohorts/:cohortId/members/:memberId/profile
 */
export const updateCohortProfileSchema = createCohortProfileSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for a profile update.",
  });

/**
 * The type used to update a cohort member profile, taken in by PATCH /cohorts/:cohortId/members/:memberId/profile
 */
export type UpdateCohortProfile = z.infer<typeof updateCohortProfileSchema>;
