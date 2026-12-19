import { backendUrl } from "@/lib/utils.ts";
import axios from "axios";
import type { OnboardUser, User } from "@/types/users.ts";

const API_URL = import.meta.env.VITE_PUBLIC_BACKEND_URL;

/**
 * Make an authenticated POST request to the backend and return the JSON response.
 */
async function postAuthed<T>(path: string, body: object): Promise<T> {
  return (
    await axios.post(`${backendUrl()}${path}`, body, { withCredentials: true })
  ).data;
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

// An error response from the backend, with its status code and message
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Calls the backend as the signed-in user, and turns error responses into an ApiError
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include", // send the sign-in cookie
    headers: { "Content-Type": "application/json", ...options.headers },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body.message) {
        message = body.message;
      }
    } catch {
      // not JSON, keep the default message
    }
    throw new ApiError(response.status, message);
  }

  // Some responses aren't JSON (204 has no body, POST sends plain "Created"),
  // so only read the body as JSON when the backend says it is JSON
  const contentType = response.headers.get("content-type");
  if (contentType === null || !contentType.includes("application/json")) {
    return undefined as T;
  }
  return response.json();
}
