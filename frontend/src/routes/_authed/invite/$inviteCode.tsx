import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { acceptInvite, getInviteDetails } from "@/lib/api.ts";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/_authed/invite/$inviteCode")({
  component: InviteLanding,
});

function InviteLanding() {
  const { inviteCode } = Route.useParams();
  const navigate = useNavigate();
  const inviteQuery = useQuery({
    queryKey: ["invite", inviteCode],
    queryFn: () => getInviteDetails(inviteCode),
  });
  const joinMutation = useMutation({
    mutationFn: () => acceptInvite(inviteCode),
    onSuccess: ({ cohortId }) =>
      navigate({
        to: "/cohorts/$cohortId/members",
        params: { cohortId },
      }),
  });

  const invite = inviteQuery.data;
  const expirationDate = invite ? new Date(invite.expirationDate) : null;
  const isExpired = expirationDate !== null && expirationDate <= new Date();
  const isUsedUp =
    invite?.maxUses !== null &&
    invite?.maxUses !== undefined &&
    invite.uses >= invite.maxUses;
  const isUnavailable = isExpired || isUsedUp;

  const loadError = inviteQuery.isError
    ? getErrorMessage(inviteQuery.error, "Unable to load this invite.")
    : null;
  const joinError = joinMutation.isError
    ? getErrorMessage(joinMutation.error, "Unable to join this cohort.")
    : null;

  return (
    <main className="text-foreground flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <img src={logo} alt="Tangles" className="w-72" />

      <h1 className="text-2xl">
        {invite
          ? `You’ve been invited to join ${invite.cohort.name}`
          : "You’ve been invited to join a cohort"}
      </h1>

      {inviteQuery.isPending && (
        <p className="text-muted-foreground text-sm" role="status">
          Loading invitation…
        </p>
      )}

      {loadError && (
        <p className="text-destructive text-sm" role="alert">
          {loadError}
        </p>
      )}

      {invite && (
        <>
          <Button
            size="lg"
            className="w-64"
            disabled={isUnavailable || joinMutation.isPending}
            onClick={() => joinMutation.mutate()}
          >
            {joinMutation.isPending ? "Joining…" : "Join Cohort"}
          </Button>

          <p className="text-muted-foreground text-sm">
            Join by{" "}
            <time dateTime={invite.expirationDate}>
              {expirationDate?.toLocaleDateString("en-AU")}
            </time>
          </p>

          {isUnavailable && (
            <p className="text-destructive text-sm" role="alert">
              {isExpired
                ? "This invitation has expired."
                : "This invitation has reached its maximum number of uses."}
            </p>
          )}

          {joinError && (
            <p className="text-destructive text-sm" role="alert">
              {joinError}
            </p>
          )}
        </>
      )}
    </main>
  );
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") {
      return message;
    }
  }

  return error instanceof Error ? error.message : fallback;
}
