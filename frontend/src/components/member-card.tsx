import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CohortMember } from "@/types/members";
import { Tag } from "@/components/tag";

type MemberCardProps = {
  member: CohortMember;
  dimmed: boolean; // for members who aren't eligible to be preferenced in the preference round e.g. trainee picking trainee
  picked: boolean; // already in the preferences bar
  onOpenProfile: () => void;
};

export function MemberCard({
  member,
  dimmed,
  picked,
  onOpenProfile,
}: MemberCardProps) {
  return (
    <Card
      onClick={onOpenProfile}
      title={dimmed ? "Can't be picked this round" : undefined}
      className={cn(
        "border-panel-border cursor-pointer rounded-3xl border-2 transition hover:shadow-md",
        dimmed && "opacity-50",
        picked && "border-selected",
      )}
    >
      <CardHeader>
        <CardTitle className="text-base">{member.user.name}</CardTitle>
        <div className="flex flex-wrap gap-1.5">
          <Tag field={member.role}>{member.role}</Tag>
          <Tag field="year">year {member.user.year}</Tag>
          <Tag field="degree">{member.user.degree}</Tag>
        </div>
      </CardHeader>
      {member.user.bio && (
        <CardContent className="line-clamp-3 text-sm">
          {member.user.bio}
        </CardContent>
      )}
    </Card>
  );
}
