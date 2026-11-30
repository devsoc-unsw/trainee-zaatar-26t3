import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_authed/cohorts/$cohortId/')({
  component: PhasesSwitchBoard,
});

// admins control a cohort's phases here (e.g. preferences, team allocation), shown as a vertical timeline
function PhasesSwitchBoard() {
  return <div>Hello "/_authed/cohorts/$cohortId/"!</div>;
}
