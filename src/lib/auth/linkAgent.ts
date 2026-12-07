import { httpClient } from "@/lib/api/httpClient";

type Agent = { id: string; displayName: string; email: string | null };

/** On every login: Support links the staff account as an agent (idempotent) and refreshes its name and email. */
export function linkAgent(accessToken: string): Promise<Agent> {
  return httpClient<Agent>("/v1/admin/support/agents/me", { method: "PUT", accessToken });
}
