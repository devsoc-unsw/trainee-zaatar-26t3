import * as z from "zod";

/**
 * The type used to represent a user profile, returned by GET /users/:userId
 */
export type User = {
  id: string;
  name: string;
  degree: string;
  year: number;
  zid: string | null;
  discordId: string;
  discordUsername: string;
  bio: string | null;
  interests: string[];
  createdAt: string;
};

/**
 * The schema used for validating onboarding input.
 *
 * A copy of the fields from `onboardUserSchema` on the backend.
 */
export const onboardUserSchema = z.strictObject({
  name: z.string().trim().min(2).max(50),
  degree: z.string().trim().min(2).max(100),
  year: z.int().min(1).max(10),
  zid: z
    .string()
    .regex(/^\d{7}$/, "zID must be 7 digits long.")
    .nullable(),
  bio: z.string().trim().max(500).nullable().optional(),
  interests: z.array(z.string().trim().min(2).max(50)).max(5).optional(),
});

/**
 * The type used when accepting an input for the onboard user form.
 */
export type OnboardUserInputType = z.input<typeof onboardUserSchema>;

/**
 * The type used to complete a user's profile, taken in by POST /users/:userId/onboarding
 */
export type OnboardUser = z.infer<typeof onboardUserSchema>;
