import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initialsOf } from "@/lib/initials";
import { cn } from "@/lib/utils";

type PersonAvatarProps = {
  /** Shown as initials while the photo loads, when it fails, and when there is none. */
  name: string | null | undefined;
  /** A public thumbnail URL (Media variant), or null when the person has no photo. */
  photoUrl?: string | null;
  size?: "default" | "sm" | "lg";
  className?: string;
  fallbackClassName?: string;
  children?: React.ReactNode;
};

/**
 * Someone's profile photo with their initials as the fallback (shadcn `Avatar`). Used for hosts and renters wherever
 * a person is shown: header menus, the car page's host, trips and messaging. `children` go inside the avatar (for
 * example an `AvatarBadge`).
 */
export function PersonAvatar({ name, photoUrl, size, className, fallbackClassName, children }: PersonAvatarProps) {
  return (
    <Avatar size={size} className={className}>
      {photoUrl && <AvatarImage src={photoUrl} alt={name ? `Photo of ${name}` : "Profile photo"} className="rounded-full object-cover" />}
      <AvatarFallback className={cn("bg-secondary font-medium text-secondary-foreground", fallbackClassName)}>
        {initialsOf(name)}
      </AvatarFallback>
      {children}
    </Avatar>
  );
}
