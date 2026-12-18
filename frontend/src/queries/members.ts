import { queryOptions } from "@tanstack/react-query";
import type { CohortRole, CohortPhase } from "@backend/generated/prisma/enums";
import type { CohortMember, FullProfile } from "../types/members";

// TODO: delete sample data
export const SAMPLE_PHASE: CohortPhase = "LEADS_OPEN";
export const SAMPLE_ME_ID = "lead-1";

function sampleMember(
  id: string,
  name: string,
  role: CohortRole,
  degree: string,
  year: number,
  bio: string,
  interests: string[],
): CohortMember {
  return {
    id,
    role,
    isCohortOnboarded: true,
    user: {
      id,
      name,
      degree,
      year,
      zid: null,
      discordId: id,
      discordUsername: name.toLowerCase().replace(" ", "_"),
      image: null,
      bio,
      interests,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  };
}

const SAMPLE_MEMBERS: CohortMember[] = [
  sampleMember(
    "lead-1",
    "Conan Edogawa",
    "lead",
    "Forensic Engineering",
    1,
    "likes sherlock",
    ["Soccer", "mystery novels"],
  ),
  sampleMember(
    "lead-2",
    "Heiji Hattori",
    "lead",
    "Mechatronic Engineering",
    3,
    "likes kendo",
    ["kendo", "motorbikes"],
  ),
  sampleMember(
    "lead-3",
    "Ai Haibara",
    "lead",
    "Chemical Engineering",
    4,
    "likes chemistry",
    ["Chemistry", "fashion"],
  ),
  sampleMember(
    "lead-4",
    "Shuichi Akai",
    "lead",
    "Systems Engineering",
    4,
    "likes bourbon",
    ["tennis", "jeet kune do"],
  ),
  sampleMember(
    "trainee-1",
    "Ran Mouri",
    "trainee",
    "Civil Engineering",
    1,
    "likes karate",
    ["karate", "Cooking"],
  ),
  sampleMember(
    "trainee-2",
    "Kazuha Toyama",
    "trainee",
    "Mechanical Engineering",
    1,
    "likes aikido",
    ["aikido", "Tennis"],
  ),
  sampleMember(
    "trainee-3",
    "Sonoko Suzuki",
    "trainee",
    "Commerce / Engineering",
    2,
    "likes kaito kid",
    ["shopping", "TENNIS"],
  ),
  sampleMember(
    "trainee-4",
    "Kaito Kuroba",
    "trainee",
    "Aerospace Engineering",
    2,
    "likes magic",
    ["magic", "hang gliding"],
  ),
];

function sampleProfile(member: CohortMember): FullProfile {
  return {
    id: member.id,
    role: member.role,
    user: member.user,
    focus: "challenge",
    timeline: "in term",
    ideas: ["a mystery-solving study planner"],
    site: null,
  };
}

export const membersQueryOptions = (cohortId: string) =>
  queryOptions({
    queryKey: ["cohorts", cohortId, "members"],
    // TODO: replace with GET /cohorts/:cohortId/members
    queryFn: async (): Promise<CohortMember[]> => SAMPLE_MEMBERS,
  });

export const memberProfileQueryOptions = (cohortId: string, memberId: string) =>
  queryOptions({
    queryKey: ["cohorts", cohortId, "members", memberId, "profile"],
    // TODO: replace with GET /cohorts/:cohortId/members/:memberId/profile
    queryFn: async (): Promise<FullProfile> => {
      const member = SAMPLE_MEMBERS.find((m) => m.id === memberId)!;
      return sampleProfile(member);
    },
  });
