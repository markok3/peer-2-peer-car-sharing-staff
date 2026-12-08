import { BrandLogo } from "@/components/layout/BrandLogo";
import { PersonAvatar } from "@/components/avatar/PersonAvatar";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { LogOutButton } from "@/features/auth";
import { getCurrentStaff } from "@/features/auth/server";
import { StaffSidebarNav } from "./StaffSidebarNav";

/** The console's sidebar: logo with a "Support" badge, the navigation, and who is signed in. */
export async function StaffSidebar() {
  const staff = await getCurrentStaff();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center gap-2 p-3">
        <BrandLogo tone="inverse" href="/" className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
        <Badge variant="primary-soft" className="group-data-[collapsible=icon]:hidden">
          Support
        </Badge>
      </SidebarHeader>
      <SidebarContent>
        <StaffSidebarNav isSupervisor={staff?.isSupervisor ?? false} />
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          {staff && (
            <SidebarMenuItem className="flex items-center gap-2 px-2 py-1.5 group-data-[collapsible=icon]:hidden">
              <PersonAvatar name={staff.name} photoUrl={null} size="sm" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-sidebar-foreground">{staff.name}</span>
                {staff.email && <span className="truncate text-xs text-sidebar-foreground/70">{staff.email}</span>}
              </span>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <LogOutButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
