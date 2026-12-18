import { z } from "zod";
import { CohortPhase } from "../generated/prisma/enums";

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

/**
 * Turn a database cohort into API's cohort object.
 */
export function toCohort(cohort: {
  id: string;
  phase: CohortPhase;
  name: string;
  description: string | null;
  createdAt: Date;
}): Cohort {
  return {
    id: cohort.id,
    phase: cohort.phase,
    name: cohort.name,
    description: cohort.description,
    createdAt: cohort.createdAt.toISOString(),
  };
}

/**
 * The Zod type used to create a cohort, taken in by POST /cohorts
 */
export const createCohortSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullable().optional(),
});

/**
 * The type used to create a cohort, taken in by POST /cohorts
 */
export type CreateCohort = z.infer<typeof createCohortSchema>;

/**
 * The Zod type used to validate an update to a cohort, taken in by PATCH /cohorts/:cohortId
 */
export const updateCohortSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().max(500).nullable().optional(),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for a cohort update.",
  });

/**
 * The Zod type used to update to a cohort, taken in by PATCH /cohorts/:cohortId
 */
export type UpdateCohort = z.infer<typeof updateCohortSchema>;
