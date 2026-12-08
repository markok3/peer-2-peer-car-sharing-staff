"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type { AuditFilter, StaffActionPage } from "../models/StaffAction";

// The staff audit log (backend `shared`, SUPERVISOR only): `GET /v1/admin/audit-log`, newest first.

export async function getAuditLog(filter: AuditFilter, page: number): Promise<ApiResult<StaffActionPage>> {
  const params = new URLSearchParams({ page: String(page), size: "25" });
  for (const [name, value] of Object.entries(filter)) {
    if (value) params.set(name, value);
  }
  return callApi<StaffActionPage>(`/v1/admin/audit-log?${params}`);
}

/** Staff members known to Support (everyone who signed in to the console), for the filter. */
export async function getStaffMembers() {
  return callApi<{ id: string; displayName: string }[]>("/v1/admin/support/agents");
}
