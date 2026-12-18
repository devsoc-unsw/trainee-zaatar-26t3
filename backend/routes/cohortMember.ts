import { Router } from "express";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import {
  CohortMember,
  FullProfile,
  UpdateCohortProfile,
  updateCohortProfileSchema,
  CreateCohortProfile,
  createCohortProfileSchema,
} from "../models/cohortMember";
import { toUser } from "../models/user";
import { validateBody } from "../middleware/validate-body";
import { requireAuth } from "../middleware/require-auth";
import { requireCohortMember } from "../middleware/require-cohort-member";

// Create router for route group
// mergeParams lets router read :cohortId, else 500 error
const router = Router({ mergeParams: true });
router.use(requireAuth, requireCohortMember);

// What a cohort member looks like, includes user and thus account profile
// Uses syntax recommended by Prisma docs
type MemberWithRelations = Prisma.CohortMemberGetPayload<{
  include: { user: { include: { profile: true } }; profile: true };
}>;

function toCohortMember(member: MemberWithRelations): CohortMember {
  return {
    id: member.userId,
    role: member.role,
    user: toUser(member.user),
    isCohortOnboarded: member.profile !== null,
  };
}

/**
 * Find a cohort member with their cohort profile and account profile (through user)
 */
function findMember(cohortId: string, userId: string) {
  return prisma.cohortMember.findUnique({
    where: { cohortId_userId: { cohortId, userId } },
    include: { user: { include: { profile: true } }, profile: true },
  });
}

/**
 * Get all members of a cohort.
 */
router.get<{ cohortId: string }>("/", async (req, res) => {
  const members = await prisma.cohortMember.findMany({
    // Skips members without an account profile since toUser would fail the whole list.
    // Those that haven't done cohort onboarding are included with isCohortOnboarded:false (for admin members page),
    // the members page for non-admins should filter them out.
    where: {
      cohortId: req.params.cohortId,
      user: { profile: { isNot: null } },
    },
    include: { user: { include: { profile: true } }, profile: true },
    orderBy: { createdAt: "asc" },
  });

  res.status(200).json(members.map(toCohortMember));
});

/**
 * Get a member's cohort profile, and account profile (through user object)
 */
router.get<{ cohortId: string; memberId: string }>(
  "/:memberId/profile",
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const memberId = req.params.memberId;

    const member = await findMember(cohortId, memberId);

    // Whilst the middleware checks the caller is in the cohort,
    // this checks whether the person of interest is
    if (!member) {
      return res.status(404).json({
        code: 404,
        message: "No cohort member found with provided ID.",
      });
    }

    // Checks whether they've done cohort onboarding
    if (!member.profile) {
      return res.status(404).json({
        code: 404,
        message: "Member has not completed cohort onboarding.",
      });
    }

    const profile: FullProfile = {
      id: member.userId,
      role: member.role,
      user: toUser(member.user),
      focus: member.profile.focus,
      timeline: member.profile.timeline,
      ideas: member.profile.ideas,
      site: member.profile.site,
    };

    res.status(200).json(profile);
  },
);

/**
 * Get a cohort member. Used primarily to check if cohort onboarding is done
 */
router.get<{ cohortId: string; memberId: string }>(
  "/:memberId",
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const memberId = req.params.memberId;

    const member = await findMember(cohortId, memberId);

    if (!member) {
      return res.status(404).json({
        code: 404,
        message: "No cohort member found with provided ID.",
      });
    }

    res.status(200).json(toCohortMember(member));
  },
);

/**
 * Update a cohort profile for a cohort member using their memberId (=userId)
 */
router.patch<{ cohortId: string; memberId: string }>(
  "/:memberId/profile",
  validateBody(updateCohortProfileSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const memberId = req.params.memberId;

    // Members can only update their own profile.
    // AuthUser is set due to requireAuth.
    if (req.authUser!.id !== memberId) {
      return res.status(403).json({
        code: 403,
        message: "You can only update your own profile.",
      });
    }

    const updates: UpdateCohortProfile = req.body;

    const updateResult = await prisma.cohortMemberProfile.updateMany({
      where: { cohortId, userId: memberId },
      data: updates,
    });

    // Checks if they have done cohort onboarding
    if (updateResult.count === 0) {
      return res.status(404).json({
        code: 404,
        message:
          "Member has not completed cohort onboarding, there is no profile to update.",
      });
    }

    // Success, no body to send
    res.sendStatus(204);
  },
);

/**
 * Create a cohort profile for a cohort member
 */
router.post<{ cohortId: string; memberId: string }>(
  "/:memberId/onboarding",
  validateBody(createCohortProfileSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const memberId = req.params.memberId;

    // Members can only create their own profile.
    // AuthUser is set due to requireAuth.
    if (req.authUser!.id !== memberId) {
      return res.status(403).json({
        code: 403,
        message: "You can only create your own profile.",
      });
    }
    // Get request body
    const profileData: CreateCohortProfile = req.body;

    try {
      await prisma.cohortMemberProfile.create({
        data: {
          cohortId: cohortId,
          userId: memberId,
          focus: profileData.focus,
          timeline: profileData.timeline,
          ideas: profileData.ideas,
          site: profileData.site,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return res.status(409).json({
          code: 409,
          message: "member has already completed cohort onboarding.",
        });
      }

      throw error;
    }

    res.sendStatus(201);
  },
);

export default router;
