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
import type { ReactNode } from "react";

type ProfileDialogProps = {
  cohortId: string;
  // If no card had been clicked then memberId would be null
  memberId: string | null;
  onClose: () => void;
};

// Every section of the profile looks the same so a small label, then its content
function ProfileSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-muted-foreground text-xs font-medium">{title}</h3>
      {children}
    </section>
  );
}

// Same shape as the coloured tags, but neutral
function PlainTag({ children }: { children: ReactNode }) {
  return (
    <span className="border-panel-border text-ink max-w-full rounded-md border px-2 py-0.5 text-xs font-medium">
      {children}
    </span>
  );
}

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
          <UserAvatar
            name={profile.user.name}
            image={profile.user.image}
            size="lg"
          />
          <div className="flex flex-col gap-2">
            <DialogTitle className="text-ink text-xl">
              {profile.user.name}
            </DialogTitle>
            <div className="flex flex-wrap gap-1.5">
              <Tag field={profile.role}>{profile.role}</Tag>
              <Tag field="year">year {profile.user.year}</Tag>
              <Tag field="degree">{profile.user.degree}</Tag>
            </div>
          </div>
        </DialogHeader>

        {profile.user.bio && (
          <ProfileSection title="About">
            <DialogDescription className="text-ink text-sm">
              {profile.user.bio}
            </DialogDescription>
          </ProfileSection>
        )}

        <ProfileSection title="This term">
          <div className="flex flex-wrap gap-1.5">
            <PlainTag>{profile.focus}</PlainTag>
            <PlainTag>{profile.timeline}</PlainTag>
          </div>
        </ProfileSection>

        {profile.ideas.length > 0 && (
          <ProfileSection title="Project ideas">
            <div className="flex flex-wrap gap-1.5">
              {profile.ideas.map((idea) => (
                <PlainTag key={idea}>{idea}</PlainTag>
              ))}
            </div>
          </ProfileSection>
        )}

        {profile.user.interests.length > 0 && (
          <ProfileSection title="Interests">
            <div className="flex flex-wrap gap-1.5">
              {profile.user.interests.map((interest) => (
                <PlainTag key={interest}>{interest}</PlainTag>
              ))}
            </div>
          </ProfileSection>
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
