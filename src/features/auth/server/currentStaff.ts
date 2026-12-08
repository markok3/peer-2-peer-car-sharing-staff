import "server-only";
import { auth } from "@/auth";
import { SUPERVISOR } from "@/lib/auth/accessTokenRoles";

export type CurrentStaff = {
  agentId: string;
  name: string;
  email: string | null;
  /** Supervisors terminate accounts and read the staff audit log (the API checks it again). */
  isSupervisor: boolean;
};

/** The signed-in staff member, from the session cookie (server components only). */
export async function getCurrentStaff(): Promise<CurrentStaff | null> {
  const session = await auth();
  if (!session?.accessToken || session.error || !session.agentId) {
    return null;
  }
  return {
    agentId: session.agentId,
    name: session.user?.name ?? "Staff",
    email: session.user?.email ?? null,
    isSupervisor: session.roles?.includes(SUPERVISOR) ?? false,
  };
}
