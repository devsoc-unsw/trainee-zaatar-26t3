import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { UserRoundShield } from "lucide-react";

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
      <UserRoundShield aria-hidden="true" className="mb-2 size-14" />

      <h1 className="text-2xl font-semibold">
        Your account does not have admin access
      </h1>
      <div className="flex items-center gap-3">
        <Link to="/cohorts" className={buttonVariants()}>
          Go Home
        </Link>
        <Button variant="secondary" onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>
    </main>
  );
}
