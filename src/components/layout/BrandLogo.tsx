import Link from "next/link";
import { CarFront } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  /** "inverse" for dark surfaces such as the navy sidebar. */
  tone?: "default" | "inverse";
  /** Where the logo links to: the queues by default. */
  href?: string;
};

/** Placeholder logo: brand-pink mark and the wordmark. */
export function BrandLogo({ className, tone = "default", href = "/" }: BrandLogoProps) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 rounded-md", className)} aria-label={`${siteConfig.name} home`}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand text-brand-foreground">
        <CarFront className="size-5" />
      </span>
      <span
        className={cn(
          "text-h4 font-bold tracking-tight",
          tone === "inverse" ? "text-sidebar-foreground" : "text-secondary dark:text-foreground",
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  );
}
