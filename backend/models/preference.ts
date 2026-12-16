import { z } from "zod";

/**
 * The type to represent a preference list of a user,
 * taken in by POST/PUT /cohorts/:cohortId/preferences/coleads and /preferences/teams
 */
export const preferencesSchema = z.strictObject({
  preferences: z
    .array(z.string())
    .min(1)
    .max(100) // Safety limit, realistically 50 trainees
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Preferences can't contain duplicates.",
    }),
});

/**
 * The type used to get a preference list, taken in by POST/PUT /cohorts/:cohortId/preferences/coleads and /preferences/teams
 */
export type Preferences = z.infer<typeof preferencesSchema>;

/**
 * The type used to represent a member in the matching results
 */
export type ResultMember = {
  id: string;
  name: string;
  discordUsername: string;
};

/**
 * The type used to represent a team in the matching results
 */
export type TeamResult = {
  id: string;
  name: string | null;
  leads: ResultMember[];
  trainees: ResultMember[];
};
