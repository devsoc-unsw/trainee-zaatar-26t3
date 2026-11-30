import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/admin/")({
  component: Admin,
});

function Admin() {
  // admin dashboard with button for settings
  <div>
      <h1>Admin Dashboard</h1>
      <Link to="/admin/settings">Settings</Link>
    </div>
}
