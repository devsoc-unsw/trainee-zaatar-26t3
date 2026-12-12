import { Router } from "express";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import { auth } from "../lib/auth";
import generator from "../lib/snowflake";
import { fromNodeHeaders } from "better-auth/node";
import { InviteDetails } from "../models/invite";

// Create router for route group
const router = Router();

/**
 * Get the details of an invite, including its cohort.
 */
router.get("/:inviteCode", async (req, res) => {
  const inviteCode = req.params.inviteCode;

  const invite = await prisma.invite.findUnique({
    where: { inviteCode },
    // As the relation field is a link not stored data
    include: { cohort: true },
  });

  // Check invite exists
  if (!invite) {
    return res.status(404).json({
      code: 404,
      message: "No invite found with provided code.",
    });
  }

  const inviteDetails: InviteDetails = {
    cohort: {
      id: invite.cohort.id,
      name: invite.cohort.name,
      description: invite.cohort.description,
      createdAt: invite.cohort.createdAt.toISOString(),
    },
    type: invite.type,
    expirationDate: invite.expirationDate.toISOString(),
    uses: invite.uses,
    maxUses: invite.maxUses,
  };

  res.status(200).json(inviteDetails);
});

/**
 * Accept an invite: add the signed-in user to the invite's cohort
 */
router.post("/:inviteCode", async (req, res) => {
  // Get the signed-in user
  const session = await auth.api.getSession({
    // Convert Express's headers to Betterauth's expected format
    headers: fromNodeHeaders(req.headers),
  });

  // Frontend _authed.tsx would redirect them to sign-in, this is for security
  if (!session) {
    return res.status(401).json({
      code: 401,
      message: "You must be signed in to accept an invite.",
    });
  }
  const userId = session.user.id;
  const inviteCode = req.params.inviteCode;

  const invite = await prisma.invite.findUnique({ where: { inviteCode } });

  // Check invite exists
  if (!invite) {
    return res.status(404).json({
      code: 404,
      message: "No invite found with provided code.",
    });
  }

  // Check invite hasn't expired or run out of uses
  const isExpired = invite.expirationDate < new Date();
  const isUsedUp = invite.maxUses !== null && invite.uses >= invite.maxUses;
  if (isExpired || isUsedUp) {
    return res.status(410).json({
      code: 410,
      message: "This invite is no longer valid.",
    });
  }

  try {
    const member = await prisma.cohortMember.create({
      data: {
        id: generator.generate().toString(),
        cohortId: invite.cohortId,
        userId,
        role: invite.type,
      },
    });

    await prisma.invite.update({
      where: { inviteCode },
      data: { uses: { increment: 1 } },
    });

    res.status(201).json({
      cohortId: member.cohortId,
      memberId: member.id,
      role: member.role,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      // Unique constraint failed: user is already in this cohort
      error.code === "P2002"
    ) {
      return res.status(409).json({
        code: 409,
        message: "You are already a member of this cohort.",
      });
    }

    throw error;
  }
});

/**
 * Delete an invite using its code.
 */
router.delete("/:inviteCode", async (req, res) => {
  const inviteCode = req.params.inviteCode;

  const deleteResult = await prisma.invite.deleteMany({
    where: { inviteCode },
  });

  // Check invite existed
  if (deleteResult.count === 0) {
    return res.status(404).json({
      code: 404,
      message: "No invite found with provided code.",
    });
  }

  res.sendStatus(204);
});

// Export router as default export.
export default router;
