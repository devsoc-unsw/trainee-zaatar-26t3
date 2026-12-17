import { prisma } from "../lib/prisma";
import generator from "../lib/snowflake";
import {
  pairLeads,
  assignTrainees,
  type Member,
  type RankedPicks,
  type Team,
  type AnswersById,
} from "./matching";
import { CohortRole } from "../generated/prisma/enums"

/**
 * Loads a cohort's members of one role in the shape the algorithm expects.
 * Members without a cohort profile get null answers.
 */
async function loadMembers(
  cohortId: string,
  role: CohortRole,
): Promise<Member[]> {
  const members = await prisma.cohortMember.findMany({
    where: { cohortId, role, user: { profile: { isNot: null } } },
    include: { profile: true },
  });

  return members.map((member) => ({
    id: member.userId,
    answers: {
      focus: member.profile?.focus ?? null,
      timeline: member.profile?.timeline ?? null,
    },
  }));
}

/**
 * Loads every member's picks of one type as ranked id lists, rank 1 first.
 */
async function loadPicks(
  cohortId: string,
  type: "colead" | "team",
): Promise<RankedPicks> {
  const rows = await prisma.preference.findMany({
    where: { cohortId, type },
    orderBy: { rank: "asc" },
  });

  const picks: RankedPicks = {};
  for (const row of rows) {
    if (picks[row.userId] === undefined) {
      picks[row.userId] = [];
    }
    picks[row.userId].push(row.pickedUserId ?? row.pickedTeamId!);
  }
  return picks;
}

/**
 * Runs at LEADS_CLOSED to pair leads and create their teams.
 * Replaces any previous teams for the cohort (no trainee picks exist yet,
 * so nothing is lost by deleting them).
 */
export async function runCoLeadMatching(cohortId: string): Promise<void> {
  const leads = await loadMembers(cohortId, "lead");
  const coleadPicks = await loadPicks(cohortId, "colead");

  // Run the algorithm
  const groups = pairLeads(leads, coleadPicks);

  await prisma.$transaction(async (tx) => {
    // Clear previous teams (members' teamId becomes null automatically)
    await tx.team.deleteMany({ where: { cohortId } });

    // Make one team per group of leads, then put those leads in it
    for (const leadIds of groups) {
      // Create the team (ids come from the same snowflake generator as users)
      const team = await tx.team.create({
        data: {
          id: generator.generate().toString(),
          cohortId,
        },
      });

      // Set teamId on every lead in this group
      await tx.cohortMember.updateMany({
        where: { cohortId, userId: { in: leadIds } },
        data: { teamId: team.id },
      });
    }
  });
}

/**
 * Runs at TEAMS_CLOSE to assigns trainees to the existing teams.
 * Replaces previous trainee assignments, never deletes teams.
 */
export async function runTeamMatching(cohortId: string): Promise<void> {
  const leads = await loadMembers(cohortId, "lead");
  const trainees = await loadMembers(cohortId, "trainee");
  // leads' picks are trainee ids, trainees' picks are team ids
  const teamPicks = await loadPicks(cohortId, "team");

  const teamRows = await prisma.team.findMany({
    where: { cohortId },
    include: { members: { where: { role: "lead" } } },
  });
  const teams: Team[] = teamRows.map((team) => ({
    id: team.id,
    leadIds: team.members.map((member) => member.userId),
  }));

   // Everyone's answers by id, so trainees can be compared with leads
  const answersById: AnswersById = {};
  for (const member of [...leads, ...trainees]) {
    answersById[member.id] = member.answers;
  }

// Run the algo
  const assigned = assignTrainees(
    teams,
    trainees,
    teamPicks,
    teamPicks,
    answersById,
  );

  await prisma.$transaction(async (transaction) => {
    await transaction.cohortMember.updateMany({
      where: { cohortId, role: "trainee" },
      data: { teamId: null },
    });

    for (const [teamId, traineeIds] of Object.entries(assigned)) {
    // Clear previous assignments
      await transaction.cohortMember.updateMany({
        where: { cohortId, userId: { in: traineeIds } },
        data: { teamId },
      });
    }
  });
}
