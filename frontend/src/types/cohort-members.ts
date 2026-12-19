import * as z from "zod";
import type { User } from "@/types/users.ts";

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
 * The allowed cohort onboarding answers.
 * Matching compares these exactly, so only these values can be saved.
 */
export const FOCUS_OPTIONS = ["challenge", "upskilling", "vibes"] as const;
export const TIMELINE_OPTIONS = ["term", "holidays", "both"] as const;

export type FocusOption = (typeof FOCUS_OPTIONS)[number];
export type TimelineOption = (typeof TIMELINE_OPTIONS)[number];

/**
 * The Zod type used to create a cohort member profile, taken in by POST /cohorts/:cohortId/members/:memberId/onboarding
 */
export const createCohortProfileSchema = z.strictObject({
  focus: z.enum(FOCUS_OPTIONS),
  timeline: z.enum(TIMELINE_OPTIONS),
  ideas: z.array(z.string().trim().min(1).max(100)).max(5),
  site: z.url().nullable().optional(),
});

/**
 * The type used when accepting an input for the create cohort member profile form.
 */
export type CreateCohortProfileInputType = z.input<
  typeof createCohortProfileSchema
>;

/**
 * The type used to create a cohort member profile, taken in by POST /cohorts/:cohortId/members/:memberId/onboarding
 */
export type CreateCohortProfile = z.infer<typeof createCohortProfileSchema>;
