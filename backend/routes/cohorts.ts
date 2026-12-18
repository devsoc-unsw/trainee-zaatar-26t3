import { Router } from "express";
import { prisma } from "../lib/prisma";
import generator from "../lib/snowflake";
import { randomUUID } from "node:crypto";
import {
  toCohort,
  CreateCohort,
  createCohortSchema,
  UpdateCohort,
  updateCohortSchema,
} from "../models/cohort";
import { CreateInvite, createInviteSchema, toInvite } from "../models/invite";
import { validateBody } from "../middleware/validate-body";
import { requireAuth } from "../middleware/require-auth";
import { getNextPhase } from "../utils/phases";
import { runCoLeadMatching, runTeamMatching } from "../utils/runMatching";
import { MatchingError } from "../utils/matching";

// Create router for route group
const router = Router();
router.use(requireAuth);

/**
 * Create a new cohort.
 */
router.post("/", validateBody(createCohortSchema), async (req, res) => {
  const newCohort: CreateCohort = req.body;
  const cohort = await prisma.cohort.create({
    data: {
      id: generator.generate().toString(),
      name: newCohort.name,
      description: newCohort.description ?? null,
    },
  });

  res.status(201).json(toCohort(cohort));
});

/**
 * Get all cohorts, newest first.
 */
router.get("/", async (req, res) => {
  const cohorts = await prisma.cohort.findMany({
    orderBy: { createdAt: "desc" },
  });

  res.status(200).json(cohorts.map(toCohort));
});

/**
 * Get a cohort using its ID.
 */
router.get("/:cohortId", async (req, res) => {
  const cohortId = req.params.cohortId;

  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
  });

  // Check if cohort exists
  if (!cohort) {
    return res.status(404).json({
      code: 404,
      message: "No cohort found with provided ID.",
    });
  }

  res.status(200).json(toCohort(cohort));
});

/**
 * Update a cohort using its ID.
 */
router.patch<{ cohortId: string }>(
  "/:cohortId",
  validateBody(updateCohortSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const cohortPatch: UpdateCohort = req.body;

    // Try updating cohort
    const updateResult = await prisma.cohort.updateMany({
      where: { id: cohortId },
      data: cohortPatch,
    });

    // Check if cohort existed
    if (updateResult.count === 0) {
      return res.status(404).json({
        code: 404,
        message: "No cohort found with provided ID.",
      });
    }

    res.sendStatus(204);
  },
);

/**
 * Delete a cohort using its ID. Will delete its members, member profiles and invites.
 */
router.delete("/:cohortId", async (req, res) => {
  const cohortId = req.params.cohortId;

  const deleteResult = await prisma.cohort.deleteMany({
    where: { id: cohortId },
  });

  // Check if cohort existed
  if (deleteResult.count === 0) {
    return res.status(404).json({
      code: 404,
      message: "No cohort found with provided ID.",
    });
  }

  res.sendStatus(204);
});

/**
 * Create a new invite for a cohort.
 */
router.post<{ cohortId: string }>(
  "/:cohortId/invites",
  validateBody(createInviteSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const newInvite: CreateInvite = req.body;

    // Check cohort exists
    const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
    if (!cohort) {
      return res.status(404).json({
        code: 404,
        message: "No cohort found with provided ID.",
      });
    }

    const invite = await prisma.invite.create({
      data: {
        inviteCode: randomUUID(),
        cohortId,
        type: newInvite.type,
        expirationDate: new Date(newInvite.expirationDate),
        maxUses: newInvite.maxUses ?? null,
      },
    });

    res.status(201).json(toInvite(invite));
  },
);

/**
 * Get all invites for a cohort, newest first.
 */
router.get("/:cohortId/invites", async (req, res) => {
  const cohortId = req.params.cohortId;

  // Check cohort exists
  const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
  if (!cohort) {
    return res.status(404).json({
      code: 404,
      message: "No cohort found with provided ID.",
    });
  }

  const invites = await prisma.invite.findMany({
    where: { cohortId },
    orderBy: { createdAt: "desc" },
  });

  res.status(200).json(invites.map(toInvite));
});

// Export router as default.
export default router;

/**
 * Initiate the next phase for this cohort.
 */
router.post("/:cohortId/phases/next", async (req, res) => {
  const cohortId = req.params.cohortId;

  // Check cohort exists
  const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
  if (!cohort) {
    return res.status(404).json({
      code: 404,
      message: "No cohort found with provided ID.",
    });
  }

  // Get the next phase for the cohort
  const nextPhase = getNextPhase(cohort.phase);

  // Check if we're on the final phase
  if (!nextPhase) {
    return res.status(409).json({
      code: 409,
      message: "This cohort is already on its final phase.",
    });
  }

  // Update cohort phase
  const updatedCohort = await prisma.cohort.update({
    where: { id: cohortId },
    data: { phase: nextPhase },
  });

  // When a preference round closes, no submisisons can sneak in.
  // When it's LEADS_CLOSED or TEAMS_CLOSE, run the algorithm. 
  try {
    if (updatedCohort.phase === "LEADS_CLOSED") {
      await runCoLeadMatching(cohortId);
    } else if (updatedCohort.phase === "TEAMS_CLOSE") {
      await runTeamMatching(cohortId);
    }
  } catch (error) {
    // Revert the phase if matching fails, else move to LEADS_RELEASED with no teams
    await prisma.cohort.update({
      where: { id: cohortId },
      data: { phase: cohort.phase },
    });
    if (error instanceof MatchingError) {
      return res.status(409).json({ code: 409, message: error.message });
    }
    throw error;
  }

  // Return 204 and the updated phase
  res.status(204).json({ phase: updatedCohort.phase });
});
