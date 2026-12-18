import { createFileRoute, redirect } from "@tanstack/react-router";
import { authSessionQueryOptions } from "@/lib/auth-client.ts";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ context, location }) => {
    // Get current auth session
    const session = await context.queryClient.query(authSessionQueryOptions);

    // Check if the user is logged in
    if (!session) {
      throw redirect({
        to: "/sign-in", // redirects to sign-in
        search: { redirect: location.href },
      });
    }

    // Check if the user is onboarded
    if (
      !session.user.isOnboarded &&
      location.pathname !== "/account-onboarding"
    ) {
      throw redirect({
        to: "/account-onboarding",
        search: { redirect: location.href },
      });
    }

    // Return user session
    return {
      session,
      user: session.user,
    };
  },
});
