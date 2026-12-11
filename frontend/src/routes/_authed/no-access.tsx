import { createFileRoute, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/no-access")({
  component: NoAccessPage,
});

function NoAccessPage() {
  const navigate = useNavigate();

  function handleSignOut() {
    // TODO: sign out logic will be provided
    navigate({ to: "/sign-in" });
  }

  return (
    <div>
      <h1>You don't have access to this page</h1>
      <button onClick={handleSignOut}>Sign out</button>
    </div>
  );
}
