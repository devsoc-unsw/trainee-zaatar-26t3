import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/no-cohort")({
  component: NoCohort,
});

// Where uses land if they are signed in and have finished account onboarding, but don't belong to a cohort
function NoCohort() {
  return (
    <main className="grid min-h-screen place-content-center gap-2 text-center">
      <h1 className="text-2xl font-semibold">You're not in a cohort yet</h1>
      <p className="text-muted-foreground">
        Ask your TP lead for an invite link to join one!
      </p>
    </main>
  );
}
