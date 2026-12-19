import { Router } from "express";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import {
  OnboardUser,
  onboardUserSchema,
  UpdateUser,
  updateUserSchema,
  User,
} from "../models/user";
import { validateBody } from "../middleware/validate-body";
import { toCohort } from "../models/cohort";

// Create router for route group
const router = Router();

/**
 * Fetch the profile for a user using their ID.
 */
router.get("/:userId", async (req, res) => {
  // Get user ID from path
  const userId = req.params.userId;

  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });

  // Check if user exists
  if (!user || !user.profile) {
    return res.status(404).json({
      code: 404,
      message: "No complete user found with provided ID.",
    });
  } else {
    // Build user profile object
    const userProfile: User = {
      id: userId,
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

    // Return user profile
    res.status(200).json(userProfile);
  }
});

/**
 * Update the profile for a user using their ID.
 */
router.patch<{ userId: string }>(
  "/:userId",
  validateBody(updateUserSchema),
  async (req, res) => {
    // Get user ID from path
    const userId = req.params.userId;

    // Get request body
    const userPatch: UpdateUser = req.body;

    // Separate name updates and profile updates
    const { name, ...profileData } = userPatch;
    const hasProfileUpdates = Object.keys(profileData).length > 0;

    // Try updating user
    const updateResult = await prisma.user.updateMany({
      where: { id: userId },
      data: {
        ...(name && { name }),
        ...(hasProfileUpdates && {
          profile: {
            update: profileData,
          },
        }),
      },
    });

    // Check if user existed
    if (updateResult.count === 0) {
      return res.status(404).json({
        code: 404,
        message: "No complete user found with provided ID.",
      });
    }

    // Otherwise, return success
    res.sendStatus(204);
  },
);

/**
 * Complete the profile onboarding for a user using their ID.
 */
router.post<{ userId: string }>(
  "/:userId/onboarding",
  validateBody(onboardUserSchema),
  async (req, res) => {
    // Get user ID from path
    const userId = req.params.userId;

    // Get request body
    const userPatch: OnboardUser = req.body;

    // Separate name update from profile creation fields
    const { name, ...profileData } = userPatch;

    // Try creating user profile
    try {
      const { profile, ...user } = await prisma.user.update({
        where: { id: userId },
        data: {
          isOnboarded: true,
          ...(name && { name }),
          profile: {
            create: { ...profileData },
          },
        },
        include: { profile: true },
      });

      // profile should never be null since it was just created,
      // but this helps with type checking
      if (!profile) {
        return res.status(500).json({
          code: 500,
          message: "Failed to create user profile.",
        });
      }

      // Build user profile object
      const userProfile: User = {
        id: userId,
        name: user.name,
        degree: profile.degree,
        year: profile.year,
        zid: profile.zid,
        discordId: user.discordId,
        discordUsername: user.discordUsername,
        bio: profile.bio,
        interests: profile.interests,
        createdAt: user.createdAt.toISOString(),
      };

      // Return user profile
      res.status(201).json(userProfile);
    } catch (error) {
      // Check if error is a Prisma error
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // User does not exist
        if (error.code === "P2025") {
          return res.status(404).json({
            code: 404,
            message: "No complete user found with provided ID.",
          });
        }

        // Unique constraint failed: User already has a profile
        if (error.code === "P2002") {
          return res.status(409).json({
            code: 409,
            message: "This user has already been onboarded.",
          });
        }
      }

      // Otherwise, throw the error
      throw error;
    }
  },
);

/**
 * Fetch the cohorts for a user using their ID.
 */
router.get<{ userId: string }>("/:userId/cohorts", async (req, res) => {
  // Get user ID from path
  const userId = req.params.userId;

  // Check if the user exists
  const userExists = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  // If the user doesn't exist, return a 404
  if (!userExists) {
    return res.status(404).json({
      code: 404,
      message: "No complete user found with provided ID.",
    });
  }

  // Get the user's memberships
  const memberships = await prisma.cohortMember.findMany({
    where: { userId },
    include: { cohort: true },
  });

  // Get the user's cohorts
  const cohorts = memberships.map((member) => toCohort(member.cohort));

  // Return the user's cohorts
  res.status(200).json(cohorts);
});

// Export router as default export.
export default router;
