import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "../types/members";

type UserAvatarProps = {
  user: User;
  // Avatar becomes large in profile popup
  size?: "md" | "lg";
};

const AVATAR_SIZES = {
  md: "size-14",
  lg: "size-16",
};

// Initials to use instead of discord picture if none or fails to load
function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function UserAvatar({ user, size = "md" }: UserAvatarProps) {
  return (
    <Avatar className={AVATAR_SIZES[size]}>
      <AvatarImage src={user.image ?? undefined} alt={user.name} />
      <AvatarFallback className="bg-[#9a887b] font-semibold text-white">
        {initials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}
