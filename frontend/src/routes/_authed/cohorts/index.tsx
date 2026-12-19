import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/cohorts/")({
  beforeLoad: () => {
    throw redirect({ to: "/no-cohort" });
  },
});
