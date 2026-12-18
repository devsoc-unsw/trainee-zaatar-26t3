import type { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";

/**
 * Middleware that sends 403 is signed-in user isn't a member of the cohort in the URL.
 */
export async function requireCohortMember(
  req: Request<{ cohortId: string }>,
  res: Response,
  next: NextFunction,
) {
  const cohortId = req.params.cohortId;
  const userId = req.authUser!.id;

  const member = await prisma.cohortMember.findUnique({
    where: { cohortId_userId: { cohortId, userId } },
  });

  if (!member) {
    res.status(403).json({
      code: 403,
      message: "You are not a member of this cohort.",
    });
    return;
  }

  next();
}
