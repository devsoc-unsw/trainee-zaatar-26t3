import { createFileRoute, Outlet } from "@tanstack/react-router";
import { MemberNav } from "@/components/non-admin-nav-bar";
import { cohortQueryOptions } from "@/queries/cohorts";

export const Route = createFileRoute("/_authed/cohorts/$cohortId/_member")({
  // TODO: bouncer, send to cohort-onboarding if not onboarded for this cohort
  // Load the cohort before the layout renders, so the nav always has its name
  loader: ({ context, params }) => {
    return context.queryClient.ensureQueryData(
      cohortQueryOptions(params.cohortId),
    );
  },
  component: MemberLayout,
});

function MemberLayout() {
  const { cohortId } = Route.useParams();

  return (
    <div className="flex h-screen gap-4 p-4">
      <MemberNav cohortId={cohortId} />
      <main className="min-w-0 flex-1 overflow-hidden">
        {/* The current page renders here */}
        <Outlet />
      </main>
    </div>
  );
}
