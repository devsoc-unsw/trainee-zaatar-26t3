import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/invite/$inviteCode")({
  component: InviteLanding,
});

// Where invite links land.
// Signed-out users are sent to the main landing page (/) to sign in with Discord first,
// then do account onboarding if they're new, then come back here.
// This is all handled by _authed.tsx, so this page doesn't need any sign-in or onboarding logic.
function InviteLanding() {
  return <div>Hello "/_authed/invite/$inviteCode"!</div>;
}
