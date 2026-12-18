import { backendUrl } from "@/lib/utils.ts";
import axios from "axios";
import type { OnboardUser, User } from "@/types/users.ts";

export type InviteDetails = {
  cohort: {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
  };
  type: "lead" | "trainee";
  expirationDate: string;
  uses: number;
  maxUses: number | null;
};

export type AcceptInviteResponse = {
  cohortId: string;
  role: "lead" | "trainee";
};

/**
 * Make an authenticated POST request to the backend and return the JSON response.
 */
async function postAuthed<T>(path: string, body: object): Promise<T> {
  return (
    await axios.post(`${backendUrl()}${path}`, body, { withCredentials: true })
  ).data;
}

/**
 * Get the details for an invite.
 */
export async function getInviteDetails(
  inviteCode: string,
): Promise<InviteDetails> {
  return (
    await axios.get<InviteDetails>(
      `${backendUrl()}/invites/${encodeURIComponent(inviteCode)}`,
      { withCredentials: true },
    )
  ).data;
}

/**
 * Accept an invite for the signed-in user.
 */
export async function acceptInvite(
  inviteCode: string,
): Promise<AcceptInviteResponse> {
  return await postAuthed<AcceptInviteResponse>(
    `/invites/${encodeURIComponent(inviteCode)}`,
    {},
  );
}

/**
 * Complete the profile onboarding for a user using their ID.
 */
export async function onboardUser(
  userId: string,
  body: OnboardUser,
): Promise<User> {
  return await postAuthed<User>(`/users/${userId}/onboarding`, body);
}
