import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/admin/")({
  component: Admin,
});

function Admin() {
  // admin dashboard that lists all cohorts for editing (rename, delete) + button for settings
  <div>
      <h1>Admin Dashboard</h1>
      <Link to="/admin/settings">Settings</Link>
    </div>
}
