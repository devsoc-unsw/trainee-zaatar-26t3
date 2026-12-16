import { Router } from "express";
import { prisma } from "../lib/prisma";
import { Preferences, preferencesSchema } from "../models/preference";
import { PreferenceType, CohortRole } from "../generated/prisma/enums";
import { requireAuth } from "../middleware/require-auth";
import { validateBody } from "../middleware/validate-body";

// Create router for route group
const router = Router({ mergeParams: true });
router.use(requireAuth);

type CheckError = { status: number; message: string };

/**
 * Find caller in a cohort
 */
function findCaller(cohortId: string, userId: string) {
  return prisma.cohortMember.findUnique({
    where: { cohortId_userId: { cohortId, userId } },
  });
}

/**
 * Get a member's preferences, in rank order
 */
async function getPreferences(
  cohortId: string,
  userId: string,
  type: PreferenceType,
): Promise<Preferences> {
  const picks = await prisma.preference.findMany({
    where: { cohortId, userId, type },
    orderBy: { rank: "asc" },
  });

  return {
    preferences: picks.map((pick) => pick.pickedUserId ?? pick.pickedTeamId!),
  };
}

/**
 * Replace a member's preference list of one type (co-lead or team)
 */
async function replacePreferences(
  cohortId: string,
  userId: string,
  type: PreferenceType,
  callerRole: CohortRole,
  pickedIds: string[],
) {
  let picksAreLeadPairs = false;
  if (type === "team" && callerRole === "trainee") {
    picksAreLeadPairs = true;
  }
  // Turn the ranked list into one row per pick
  const rows = pickedIds.map((pickedId, index) => ({
    cohortId,
    userId,
    type,
    rank: index + 1,
    pickedUserId: picksAreLeadPairs ? null : pickedId,
    pickedTeamId: picksAreLeadPairs ? pickedId : null,
  }));

  const deleteOldList = prisma.preference.deleteMany({
    where: { cohortId, userId, type },
  });
  const insertNewList = prisma.preference.createMany({ data: rows });

  // If inserting fails then the delete is undone too
  await prisma.$transaction([deleteOldList, insertNewList]);
}

/**
 * Check the caller is a lead
 */
async function checkLead(
  cohortId: string,
  userId: string,
): Promise<CheckError | null> {
  const caller = await findCaller(cohortId, userId);

  if (!caller) {
    return {
      status: 403,
      message: "You are not a member of this cohort.",
    };
  }

  if (caller.role !== "lead") {
    return {
      status: 403,
      message: "Only leads have co-lead preferences.",
    };
  }

  return null;
}

/**
 * Check the lead may submit these co-lead preferences
 */
async function checkColeadPicks(
  cohortId: string,
  userId: string,
  preferences: string[],
): Promise<CheckError | null> {
  const leadError = await checkLead(cohortId, userId);
  if (leadError) {
    return leadError;
  }

  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    select: { phase: true },
  });
  if (cohort?.phase !== "LEADS_OPEN") {
    return {
      status: 403,
      message: "Co-lead preferences are not open.",
    };
  }

  if (preferences.includes(userId)) {
    return {
      status: 422,
      message: "You can't pick yourself.",
    };
  }

  const pickedColeads = await prisma.cohortMember.count({
    where: { cohortId, userId: { in: preferences }, role: "lead" },
  });
  if (pickedColeads !== preferences.length) {
    return {
      status: 422,
      message: "Every pick must be a lead in this cohort.",
    };
  }

  return null;
}

/**
 * Check the caller may submit these team preferences
 */
async function checkTeamPicks(
  cohortId: string,
  role: CohortRole,
  preferences: string[],
): Promise<CheckError | null> {
  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    select: { phase: true },
  });
  if (cohort?.phase !== "TEAMS_OPEN") {
    return {
      status: 403,
      message: "Team preferences are not open.",
    };
  }

  if (role === "lead") {
    const pickedTrainees = await prisma.cohortMember.count({
      where: { cohortId, userId: { in: preferences }, role: "trainee" },
    });
    if (pickedTrainees !== preferences.length) {
      return {
        status: 422,
        message: "Every pick must be a trainee in this cohort.",
      };
    }
  } else {
    const pickedTeams = await prisma.team.count({
      where: { cohortId, id: { in: preferences } },
    });
    if (pickedTeams !== preferences.length) {
      return {
        status: 422,
        message: "Every pick must be a team in this cohort.",
      };
    }
  }

  return null;
}

/**
 * Create a lead's co-lead preferences
 */
router.post<{ cohortId: string }>(
  "/coleads",
  validateBody(preferencesSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const userId = req.authUser!.id;
    const body: Preferences = req.body;

    const error = await checkColeadPicks(cohortId, userId, body.preferences);
    if (error) {
      return res
        .status(error.status)
        .json({ code: error.status, message: error.message });
    }

    const existing = await prisma.preference.count({
      where: { cohortId, userId, type: "colead" },
    });
    if (existing > 0) {
      return res.status(409).json({
        code: 409,
        message: "You already have co-lead preferences, replace using PUT.",
      });
    }

    await replacePreferences(
      cohortId,
      userId,
      "colead",
      "lead",
      body.preferences,
    );
    res.sendStatus(201);
  },
);

/**
 * Create a member's team preferences
 */
router.post<{ cohortId: string }>(
  "/teams",
  validateBody(preferencesSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const userId = req.authUser!.id;
    const body: Preferences = req.body;

    const caller = await findCaller(cohortId, userId);
    if (!caller) {
      return res.status(403).json({
        code: 403,
        message: "You are not a member of this cohort.",
      });
    }

    const error = await checkTeamPicks(cohortId, caller.role, body.preferences);
    if (error) {
      return res.status(error.status).json({
        code: error.status,
        message: error.message,
      });
    }

    const existing = await prisma.preference.count({
      where: { cohortId, userId, type: "team" },
    });
    if (existing > 0) {
      return res.status(409).json({
        code: 409,
        message: "You already have team preferences, replace using PUT.",
      });
    }

    await replacePreferences(
      cohortId,
      userId,
      "team",
      caller.role,
      body.preferences,
    );
    res.sendStatus(201);
  },
);

/**
 * Fetch a lead's co-lead preferences, in rank order
 */
router.get<{ cohortId: string }>("/coleads", async (req, res) => {
  const cohortId = req.params.cohortId;
  const userId = req.authUser!.id;

  const error = await checkLead(cohortId, userId);
  if (error) {
    return res
      .status(error.status)
      .json({ code: error.status, message: error.message });
  }

  res.status(200).json(await getPreferences(cohortId, userId, "colead"));
});

/**
 * Fetch a member's team preferences, in rank order
 */
router.get<{ cohortId: string }>("/teams", async (req, res) => {
  const cohortId = req.params.cohortId;
  const userId = req.authUser!.id;

  const caller = await findCaller(cohortId, userId);

  if (!caller) {
    return res.status(403).json({
      code: 403,
      message: "You are not a member of this cohort.",
    });
  }

  res.status(200).json(await getPreferences(cohortId, userId, "team"));
});

/**
 * Replace a lead's co-lead preferences
 */
router.put<{ cohortId: string }>(
  "/coleads",
  validateBody(preferencesSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const userId = req.authUser!.id;
    const body: Preferences = req.body;

    const error = await checkColeadPicks(cohortId, userId, body.preferences);
    if (error) {
      return res.status(error.status).json({
        code: error.status,
        message: error.message,
      });
    }

    await replacePreferences(
      cohortId,
      userId,
      "colead",
      "lead",
      body.preferences,
    );
    res.sendStatus(204);
  },
);

/**
 * Replace a member's team preferences
 */
router.put<{ cohortId: string }>(
  "/teams",
  validateBody(preferencesSchema),
  async (req, res) => {
    const cohortId = req.params.cohortId;
    const userId = req.authUser!.id;
    const body: Preferences = req.body;
    const caller = await findCaller(cohortId, userId);
    if (!caller) {
      return res.status(403).json({
        code: 403,
        message: "You are not a member of this cohort.",
      });
    }

    const error = await checkTeamPicks(cohortId, caller.role, body.preferences);
    if (error) {
      return res.status(error.status).json({
        code: error.status,
        message: error.message,
      });
    }

    await replacePreferences(
      cohortId,
      userId,
      "team",
      caller.role,
      body.preferences,
    );
    res.sendStatus(204);
  },
);

export default router;
