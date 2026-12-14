import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/account-onboarding")({
  component: AccountOnboarding,
});

function AccountOnboarding() {
  return <div>Hello "/_authed/account-onboarding"!</div>;
}
