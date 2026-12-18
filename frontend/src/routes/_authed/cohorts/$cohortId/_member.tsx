import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/cohorts/$cohortId/_member")({
  component: MemberLayout,
});

function MemberLayout() {
  return (
    <div className="flex h-screen gap-4 p-4">
      <nav className="border-panel-border shadow-panel w-64 shrink-0 rounded-3xl border-2 bg-white p-4">
        navbar
      </nav>
      <main className="min-w-0 flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
