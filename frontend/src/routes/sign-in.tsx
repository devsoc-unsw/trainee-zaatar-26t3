import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@/lib/auth-client.ts";
import { frontendUrl } from "@/lib/utils.ts";
import logo from "../assets/logo.png";
import { Button } from "@/components/ui/button";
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
    // similar styling to landing page
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#FBF6F2] px-4 text-center">
      {/** logo png */}
      <div className="h-42 overflow-hidden">
        <img src={logo} alt="Tangles logo" className="w-56" />
      </div>
      {/** card with buttons */}
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-[20px] border-2 border-[#D2C8C1] bg-white p-10 shadow-[4px_4px_0_#D2C8C1]">
        <h1 className="mb-2 text-2xl font-semibold text-[#532D12]">
          Sign in to continue
        </h1>
        {/** imported button from sign in page */}
        <Button size="lg" className="w-full" onClick={handleSignIn}>
          Continue with Discord
        </Button>
        <p className="text-muted-foreground text-sm">
          New here? We'll create your account automatically.
        </p>
      </div>
    </main>
  );
}
