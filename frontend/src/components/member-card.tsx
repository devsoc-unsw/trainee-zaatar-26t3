import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CohortMember } from "@/types/members";

type MemberCardProps = {
  member: CohortMember;
  dimmed: boolean; // for members who aren't eligible to be preferenced in the preference round e.g. trainee picking trainee 
  onOpenProfile: () => void;
};

export function MemberCard({ member, dimmed, onOpenProfile }: MemberCardProps) {
  return (
    <Card
      onClick={onOpenProfile}
      title={dimmed ? "Can't be picked this round" : undefined}
      className={cn("cursor-pointer transition hover:shadow-md", dimmed && "opacity-50")}
    >
      <CardHeader>
        <CardTitle className="text-base">{member.user.name}</CardTitle>
        <CardDescription>
          {member.role} · {member.user.degree}, year {member.user.year}
        </CardDescription>
      </CardHeader>
      {member.user.bio && (
        <CardContent className="line-clamp-3 text-sm">{member.user.bio}</CardContent>
      )}
    </Card>
  );
}