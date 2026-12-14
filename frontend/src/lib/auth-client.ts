import { createAuthClient } from "better-auth/react";
import { QueryClient, queryOptions } from "@tanstack/react-query";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_PUBLIC_BACKEND_URL,
  plugins: [
    inferAdditionalFields({
      user: {
        discordId: { type: "string" },
        discordUsername: { type: "string" },
        isOnboarded: { type: "boolean" },
      },
    }),
  ],
});

export async function signOutAndClear(queryClient: QueryClient) {
  // Sign out
  await authClient.signOut();

  // Clear cache
  queryClient.clear();
}

export type Session = typeof authClient.$Infer.Session;

/**
 * The query options used when fetching the auth session in a TanStack query.
 */
export const authSessionQueryOptions = queryOptions({
  queryKey: ["auth", "session"],
  queryFn: async () => {
    return await authClient.getSession({
      fetchOptions: { throw: true },
    });
  },
  staleTime: 1000 * 60 * 5,
});
