import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

  // Close triggered by clicking outside, pressing Esc or the X button
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  let content;
  if (profile) {
    content = (
      <>
        <DialogHeader>
          <DialogTitle>{profile.user.name}</DialogTitle>
          <DialogDescription>
            {profile.role} · {profile.user.degree}, year {profile.user.year}
          </DialogDescription>
        </DialogHeader>
        {profile.user.bio && <p className="text-sm">{profile.user.bio}</p>}
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Focus</dt>
          <dd>{profile.focus}</dd>
          <dt className="text-muted-foreground">Timeline</dt>
          <dd>{profile.timeline}</dd>
          <dt className="text-muted-foreground">Ideas</dt>
          <dd>{profile.ideas.join(", ")}</dd>
        </dl>
      </>
    );
  } else {
    content = <DialogTitle>Loading…</DialogTitle>;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>{content}</DialogContent>
    </Dialog>
  );
}
