import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { AuditLogView } from "@/features/audit";
import { getCurrentStaff } from "@/features/auth/server";

export const metadata: Metadata = { title: "Audit log" };

/** The staff audit log, for supervisors (the API refuses everyone else too). */
export default async function AuditLogPage() {
  const staff = await getCurrentStaff();
  if (!staff?.isSupervisor) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldAlert />
          </EmptyMedia>
          <EmptyTitle>Supervisors only</EmptyTitle>
          <EmptyDescription>Ask an admin for the supervisor role if you need to read the staff audit log.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <AuditLogView />;
}
