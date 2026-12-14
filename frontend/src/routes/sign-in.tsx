import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client.ts";
import { frontendUrl } from "@/lib/utils.ts";

type SignInSearch = {
  redirect?: string; // page to return to after signing in
};

export const Route = createFileRoute("/sign-in")({
  validateSearch: (search: Record<string, unknown>): SignInSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { redirect: redirectParam } = Route.useSearch();

  // TODO: When actually implementing sign in, have a sensible default redirect URL (cohorts dashboard for users?)
  const redirect = redirectParam ?? "/default-redirect-url";

  // Handle sign in logic for use when this page is implemented
  // It is worth noting that this handles the redirect once the user completes sign in
  const handleSignIn = async () => {
    await authClient.signIn.social({
      provider: "discord",
      callbackURL: `${frontendUrl()}/${redirect}`,
      newUserCallbackURL: `${frontendUrl()}/account-oboarding?redirect=${encodeURIComponent(redirect)}`,
    });
  };

  // Return the actual component
  return (
    <div>
      <h1>Sign in to continue</h1>
      <button onClick={handleSignIn}>Continue with Discord</button>
      <p>New here? We'll create your account automatically.</p>
    </div>
  );
}
