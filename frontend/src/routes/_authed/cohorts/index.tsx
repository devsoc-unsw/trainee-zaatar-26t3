import { createFileRoute, redirect } from "@tanstack/react-router";
import { Card } from "@/components/ui/card.tsx";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getUserCohorts } from "@/lib/api.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import { Ghost } from "lucide-react";
import { CohortCard } from "@/components/cohort-card.tsx";

// Query options to fetch a user's cohort, given their ID
const userCohortsQueryOptions = (userId: string) => ({
  queryKey: ["user", "cohorts", userId],
  queryFn: () => getUserCohorts(userId),
});

export const Route = createFileRoute("/_authed/cohorts/")({
  loader: async ({ context }) => {
    // Fetch cohorts
    const cohorts = await context.queryClient.query(
      userCohortsQueryOptions(context.user.id),
    );

    // If the user is only in one cohort, redirect to its page
    if (cohorts.length === 1) {
      throw redirect({
        to: "/cohorts/$cohortId",
        params: { cohortId: cohorts[0].id },
        replace: true,
      });
    }
  },
  component: UserCohorts,
  pendingComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-4">
        <Spinner className={"inline size-14"} />
        <span className="text-3xl">Loading Cohorts</span>
      </div>
    </div>
  ),
  pendingMs: 500,
});

function UserCohorts() {
  // Get the logged-in user
  const { user } = Route.useRouteContext();
  const { data: cohorts } = useSuspenseQuery(userCohortsQueryOptions(user.id));

  // Check if the user has no cohorts
  if (!cohorts || cohorts.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
        <Ghost className="mb-2 size-14" />
        <h1 className="text-2xl font-semibold">You aren't in a cohort yet!</h1>
        <p className="text-muted-foreground">
          Ask the training program directors for an invite link to join one!
        </p>
      </main>
    );
  }

  // Return cohorts
  return (
    <div className="flex h-screen flex-col p-8 md:flex-row">
      <h1 className="mb-6 pr-8 font-serif text-4xl">Your Cohorts</h1>
      <Card className="h-full w-full overflow-y-auto p-10" tabIndex={-1}>
        <div className="flex flex-col gap-y-5">
          {cohorts.map((cohort) => (
            <CohortCard key={cohort.id} cohort={cohort} />
          ))}
        </div>
      </Card>
    </div>
  );
}
