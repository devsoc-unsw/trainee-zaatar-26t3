import { z } from "zod";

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
 * The Zod type used to validate an update to a user profile, taken in by PATCH /users/:userId
 */
export const updateUserSchema = z
  .strictObject({
    name: z.string().trim().min(2).max(50),
    degree: z.string().trim().min(2).max(100),
    year: z.int().min(1).max(10),
    zid: z
      .string()
      .regex(/^\d{7}$/, "zID must be 7 digits long.")
      .nullable(),
    bio: z.string().trim().max(500).nullable(),
    interests: z.array(z.string().trim().min(2).max(50)).max(20),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for a user profile update.",
  });

/**
 * The type used to selectively update a user's profile, taken in by PATCH /users/:userId
 */
export type UpdateUser = z.infer<typeof updateUserSchema>;

/**
 * The Zod type used to complete a user's profile, taken in by POST /users/:userId/onboarding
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
  interests: z.array(z.string().trim().min(2).max(50)).max(20).optional(),
});

/**
 * The type used to complete a user's profile, taken in by POST /users/:userId/onboarding
 */
export type OnboardUser = z.infer<typeof onboardUserSchema>;
