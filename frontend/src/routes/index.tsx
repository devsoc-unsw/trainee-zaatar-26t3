import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <div>
      <h1>Tangles</h1>
      <p>Team matching for DevSoc TP.</p>
      <Link to="/sign-in">Get started</Link>
    </div>
  );
}
