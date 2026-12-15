import { createFileRoute, Link } from "@tanstack/react-router";

import { buttonVariants } from "@/components/ui/button";
import logo from "../assets/logo.png";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#FBF6F2] text-center">
      <div className="h-52 overflow-hidden">
        <img src={logo} alt="" className="w-70" />
      </div>
      <p className="text-muted-foreground max-w-md">
        Team matching for DevSoc TP. Join your cohort, share your preferences,
        and get placed into a team.
      </p>
      <Link to="/sign-in" className={buttonVariants({ size: "lg" })}>
        Get Started
      </Link>
    </main>
  );
}
