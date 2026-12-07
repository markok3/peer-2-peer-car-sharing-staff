"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inbox, MessageSquareText } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV = [
  { href: "/", label: "Cases", icon: Inbox, active: (path: string) => path === "/" || path.startsWith("/cases") },
  { href: "/macros", label: "Macros", icon: MessageSquareText, active: (path: string) => path.startsWith("/macros") },
] as const;

/** The console's navigation; client component to highlight the current page. */
export function StaffSidebarNav() {
  const pathname = usePathname();
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {NAV.map(({ href, label, icon: Icon, active }) => (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton asChild isActive={active(pathname)} tooltip={label}>
                <Link href={href}>
                  <Icon />
                  <span>{label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
