import { z } from "zod";
import type { Prisma } from "../generated/prisma/client";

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
 * Turn a database user to API's User. Used by ../routes/cohortMember.ts
 */
export function toUser(
  user: Prisma.UserGetPayload<{ include: { profile: true } }>,
): User {
  // profile should never be null since those that pass the _authed bouncer
  // should have done account onboarding,
  // but this helps with type checking
  if (!user.profile) {
    throw new Error(`User ${user.id} has no account profile.`);
  }
  return {
    id: user.id,
    name: user.name,
    degree: user.profile.degree,
    year: user.profile.year,
    zid: user.profile.zid,
    discordId: user.discordId,
    discordUsername: user.discordUsername,
    bio: user.profile.bio,
    interests: user.profile.interests,
    createdAt: user.createdAt.toISOString(),
  };
}

/**
 * The type used to complete a user's profile, taken in by POST /users/:userId/onboarding
 */
export type OnboardUser = z.infer<typeof onboardUserSchema>;
