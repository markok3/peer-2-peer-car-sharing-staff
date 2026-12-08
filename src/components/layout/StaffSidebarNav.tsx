"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Car, FileWarning, Inbox, MessageSquareText, ScrollText, UsersRound } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV = [
  { href: "/", label: "Cases", icon: Inbox, active: (path: string) => path === "/" || path.startsWith("/cases") },
  { href: "/accounts", label: "Accounts", icon: UsersRound, active: (path: string) => path.startsWith("/accounts") },
  { href: "/cars", label: "Cars", icon: Car, active: (path: string) => path.startsWith("/cars") },
  { href: "/trips", label: "Trips", icon: CalendarDays, active: (path: string) => path.startsWith("/trips") },
  { href: "/claims", label: "Claims", icon: FileWarning, active: (path: string) => path.startsWith("/claims") },
  { href: "/macros", label: "Macros", icon: MessageSquareText, active: (path: string) => path.startsWith("/macros") },
];

/** Supervisors only. */
const SUPERVISOR_NAV = [
  { href: "/audit-log", label: "Audit log", icon: ScrollText, active: (path: string) => path.startsWith("/audit-log") },
];

/** The console's navigation; client component to highlight the current page. */
export function StaffSidebarNav({ isSupervisor }: { isSupervisor: boolean }) {
  const pathname = usePathname();
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {[...NAV, ...(isSupervisor ? SUPERVISOR_NAV : [])].map(({ href, label, icon: Icon, active }) => (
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
