import { z } from "zod";
import { Cohort } from "./cohort";

/**
 * The type used to represent an invite, returned by GET /cohorts/:cohortId/invites
 */
export type Invite = {
  inviteCode: string;
  type: "lead" | "trainee";
  expirationDate: string;
  uses: number;
  maxUses: number | null;
};

/**
 * Turn a database invite into the API's invite object.
 */
export function toInvite(invite: {
  inviteCode: string;
  type: "lead" | "trainee";
  expirationDate: Date;
  uses: number;
  maxUses: number | null;
}): Invite {
  return {
    inviteCode: invite.inviteCode,
    type: invite.type,
    expirationDate: invite.expirationDate.toISOString(),
    uses: invite.uses,
    maxUses: invite.maxUses,
  };
}

/**
 * The type used to represent an invite with its cohort, returned by GET /invites/:inviteCode
 */
export type InviteDetails = {
  cohort: Cohort;
  type: "lead" | "trainee";
  expirationDate: string;
  uses: number;
  maxUses: number | null;
};

/**
 * The zod type used to validate a new invite, taken in by POST /cohorts/:cohortId/invites
 */
export const createInviteSchema = z.strictObject({
  type: z.enum(["lead", "trainee"]),
  expirationDate: z.iso
    .datetime()
    .refine((date) => new Date(date) > new Date(), {
      message: "Expiration date must be in the future.",
    }),
  maxUses: z.int().min(1).nullable().optional(),
});

/**
 * The type used to create an invite, taken in by POST /cohorts/:cohortId/invites
 */
export type CreateInvite = z.infer<typeof createInviteSchema>;
