import "server-only";
import { auth } from "@/auth";

export type CurrentStaff = { agentId: string; name: string; email: string | null };

/** The signed-in staff member, from the session cookie (server components only). */
export async function getCurrentStaff(): Promise<CurrentStaff | null> {
  const session = await auth();
  if (!session?.accessToken || session.error || !session.agentId) {
    return null;
  }
  return { agentId: session.agentId, name: session.user?.name ?? "Staff", email: session.user?.email ?? null };
}
