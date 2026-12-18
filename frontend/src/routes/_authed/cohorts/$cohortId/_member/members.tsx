import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_authed/cohorts/$cohortId/_member/members",
)({
  component: MemberLayout,
});

function MemberLayout() {
  return (
    <div className="flex h-screen gap-4 p-4">
      <nav className="w-64 shrink-0 rounded-2xl border bg-white p-4">
        navbar
      </nav>
      <main className="min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
