import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/admin/settings")({
  component: AdminSettings,
});

// this page is for editing admin access of accounts + sign out
function AdminSettings() {
  return <div>Hello "/_authed/admin/settings"!</div>;
}
