import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/no-access")({
  component: NoAccessPage,
});

function NoAccessPage() {
  const navigate = useNavigate();

  function handleSignOut() {
    // TODO: Add sign-out logic as part of OAuth.
    navigate({ to: "/" });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-2xl font-semibold">
        Your account does not have admin access
      </h1>
      <Button onClick={handleSignOut}>Sign Out</Button>
    </main>
  );
}
