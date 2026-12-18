import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CircleUser, ChevronDown } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { cohortQueryOptions } from "@/queries/cohorts";

type MemberNavProps = {
  cohortId: string;
};

// TanStack marks the link to the current page with data-status="active", which gives it the darker sage
const NAV_LINK_CLASS =
  "rounded-lg bg-nav px-4 py-3 text-center font-semibold text-white shadow-nav transition hover:brightness-95 data-[status=active]:bg-nav-active data-[status=active]:shadow-nav-active";
export function MemberNav({ cohortId }: MemberNavProps) {
  const { data: cohort } = useSuspenseQuery(cohortQueryOptions(cohortId));
  const { data: session } = authClient.useSession();

  return (
    <nav className="border-panel-border shadow-panel flex w-64 shrink-0 flex-col rounded-3xl border-2 bg-white p-6">
      {/* Logo and the current cohort */}
      <div className="flex items-center gap-3">
        <span className="text-ink text-2xl font-semibold">Tangles</span>
        {/* TODO (after showcase): list all the user's cohorts here and navigate on change */}
        <div className="relative">
          <select
            value={cohort.id}
            onChange={() => {}}
            className="bg-badge text-ink appearance-none rounded-md py-1 pr-7 pl-2.5 text-xs font-medium"
          >
            <option value={cohort.id}>{cohort.name}</option>
          </select>
          <ChevronDown className="text-ink pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2" />
        </div>
      </div>

      <div className="mt-12 flex flex-col gap-3">
        <Link
          to="/cohorts/$cohortId/team"
          params={{ cohortId }}
          className={NAV_LINK_CLASS}
        >
          My Team
        </Link>
        <Link
          to="/cohorts/$cohortId/members"
          params={{ cohortId }}
          className={NAV_LINK_CLASS}
        >
          Members
        </Link>
      </div>

      {/* The signed-in user, pinned to the bottom */}
      <Link
        to="/cohorts/$cohortId/settings"
        params={{ cohortId }}
        className="bg-avatar mt-auto flex items-center gap-2 rounded-lg px-4 py-3 font-semibold text-white"
      >
        <CircleUser className="size-5" />
        {session?.user.name ?? "Profile"}
      </Link>
    </nav>
  );
}
