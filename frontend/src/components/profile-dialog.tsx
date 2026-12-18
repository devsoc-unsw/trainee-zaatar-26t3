import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tag } from "@/components/tag";
import { UserAvatar } from "@/components/avatar";
import { memberProfileQueryOptions } from "@/queries/members";

type ProfileDialogProps = {
  cohortId: string;
  // If no card had been clicked then memberId would be null
  memberId: string | null;
  onClose: () => void;
};

export function ProfileDialog({
  cohortId,
  memberId,
  onClose,
}: ProfileDialogProps) {
  const isOpen = memberId !== null;

  // Only fetch once a card has been clicked
  const { data: profile } = useQuery({
    ...memberProfileQueryOptions(cohortId, memberId ?? ""),
    enabled: isOpen,
  });

  // Close triggered by clicking outside, pressing Esc or the x button
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  let content;
  if (profile) {
    content = (
      <>
        {/* Avatar next to the name, like the cards */}
        <DialogHeader className="flex-row items-center gap-4 space-y-0 text-left">
          <UserAvatar user={profile.user} size="lg" />
          <div className="flex flex-col gap-2">
            <DialogTitle className="text-xl">{profile.user.name}</DialogTitle>
            <div className="flex flex-wrap gap-1.5">
              <Tag field={profile.role}>{profile.role}</Tag>
              <Tag field="year">year {profile.user.year}</Tag>
              <Tag field="degree">{profile.user.degree}</Tag>
            </div>
          </div>
        </DialogHeader>

        {profile.user.bio && (
          <DialogDescription className="text-foreground text-sm">
            {profile.user.bio}
          </DialogDescription>
        )}

        {/* Their answers for this cohort */}
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Focus</dt>
          <dd>{profile.focus}</dd>
          <dt className="text-muted-foreground">Timeline</dt>
          <dd>{profile.timeline}</dd>
          <dt className="text-muted-foreground">Ideas</dt>
          <dd>{profile.ideas.join(", ")}</dd>
        </dl>

        {profile.user.interests.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Interests
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {profile.user.interests.map((interest) => (
                <span
                  key={interest}
                  className="bg-muted rounded-full px-3 py-0.5 text-xs"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}
      </>
    );
  } else {
    content = <DialogTitle>Loading…</DialogTitle>;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="border-panel-border shadow-panel max-w-md gap-5 rounded-3xl border-2">
        {content}
      </DialogContent>
    </Dialog>
  );
}
