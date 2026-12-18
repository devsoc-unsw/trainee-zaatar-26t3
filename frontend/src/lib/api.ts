import { backendUrl } from "@/lib/utils.ts";
import axios from "axios";
import type { OnboardUser, User } from "@/types/users.ts";
import type { Cohort } from "@/types/cohorts.ts";

/**
 * Make an authenticated GET request to the backend and return the JSON response.
 */
async function getAuthed<T>(path: string): Promise<T> {
  return (await axios.get(`${backendUrl()}${path}`, { withCredentials: true }))
    .data;
}

/**
 * Make an authenticated POST request to the backend and return the JSON response.
 */
async function postAuthed<T>(path: string, body: object): Promise<T> {
  return (
    await axios.post(`${backendUrl()}${path}`, body, { withCredentials: true })
  ).data;
}

/**
 * Get the cohorts for a user using their ID.
 */
export async function getUserCohorts(userId: string): Promise<Cohort[]> {
  return await getAuthed<Cohort[]>(`/users/${userId}/cohorts`);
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
