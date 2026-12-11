import { createFileRoute, useNavigate } from "@tanstack/react-router";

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
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();

  function handleSignIn() {
    // TODO: real Discord sign in
    navigate({ href: redirect ?? "/onboarding" });
  }

  return (
    <div>
      <h1>Sign in to continue</h1>
      <button onClick={handleSignIn}>Continue with Discord</button>
      <p>New here? We'll create your account automatically.</p>
    </div>
  );
}
