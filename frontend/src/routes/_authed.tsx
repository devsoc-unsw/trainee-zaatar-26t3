import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed")({
  beforeLoad: ({ location }) => {
    const isSignedIn = true; // TODO: replace with real auth check
    const accountOnboarded = true; // TODO: has the user finished account onboarding?
    if (!isSignedIn) {
      throw redirect({
        to: "/", // redirects to landing page
        search: { redirect: location.href },
      });
    }

    if (accountOnboarded !== true && location.pathname !== "/onboarding") {
      throw redirect({ to: "/account-onboarding" });
    }
  },
});
