"use client";

import { LogOut } from "lucide-react";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { useLogOut } from "../hooks/useLogOut";

/** The sidebar's "Log out". */
export function LogOutButton() {
  const { pending, logOut } = useLogOut();
  return (
    <SidebarMenuButton onClick={logOut} disabled={pending} tooltip="Log out">
      <LogOut />
      <span>Log out</span>
    </SidebarMenuButton>
  );
}
