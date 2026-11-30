import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/admin/cohorts/$cohortId")({
  component: AdminNavBar,
});

// also link to admin/settings.tsx
function AdminNavBar() {
  return <div>Hello "/_authed/admin/cohorts/$cohortId"!</div>;
}
