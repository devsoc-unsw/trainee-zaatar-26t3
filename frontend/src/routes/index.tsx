import { createFileRoute, useNavigate } from "@tanstack/react-router";

type LandingSearch = {
  redirect?: string; // page to return to after signing in
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): LandingSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: Landing,
});

function Landing() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();

  function handleSignIn() {
    // TODO: real Discord sign in
    navigate({ href: redirect ?? "/onboarding" });
  }

  return (
    <div>
      <h1>Tangles</h1>
      <button onClick={handleSignIn}>Continue with Discord</button>
      <p>New here? We'll create your account automatically.</p>
    </div>
  );
}
