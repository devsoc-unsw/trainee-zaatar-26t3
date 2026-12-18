import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type UserAvatarProps = {
  name: string;
  image: string | null;
  // Avatar becomes large in profile popup
  size?: "md" | "lg";
};

const AVATAR_SIZES = {
  sm: "size-7 text-xs",
  md: "size-12 text-lg",
  lg: "size-16 text-2xl",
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

export function UserAvatar({ name, image, size = "md" }: UserAvatarProps) {
  return (
    <Avatar className={AVATAR_SIZES[size]}>
      <AvatarImage src={image ?? undefined} alt={name} />
      <AvatarFallback className="bg-avatar font-semibold text-white">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
