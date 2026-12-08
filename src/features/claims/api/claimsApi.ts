"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type { ClaimQueue, ClaimStats, ClaimSummary, ClaimsAbout, DamageClaim } from "../models/Claim";
import type { ClaimNoteInput, DecideClaimInput } from "../schemas/claimSchemas";

// Damage claims' staff endpoints (STAFF): `/v1/admin/claims/**`. A case id, when the action is taken for a case, goes
// to the audit log.

export async function searchClaims(queue: ClaimQueue): Promise<ApiResult<ClaimSummary[]>> {
  return callApi<ClaimSummary[]>(`/v1/admin/claims?status=${encodeURIComponent(queue)}`);
}

export async function claimsAbout(about: ClaimsAbout): Promise<ApiResult<ClaimSummary[]>> {
  const params = new URLSearchParams({ status: "ALL", ...about });
  return callApi<ClaimSummary[]>(`/v1/admin/claims?${params}`);
}

export async function getClaimStats(): Promise<ApiResult<ClaimStats>> {
  return callApi<ClaimStats>("/v1/admin/claims/stats");
}

export async function getClaim(claimId: string): Promise<ApiResult<DamageClaim>> {
  return callApi<DamageClaim>(`/v1/admin/claims/${encodeURIComponent(claimId)}`);
}

export async function decideClaim(claimId: string, input: DecideClaimInput, caseId: string | null) {
  return callApi<DamageClaim>(`/v1/admin/claims/${encodeURIComponent(claimId)}/decision`, {
    method: "POST",
    body: { approvedAmount: Number(input.approvedAmount), reason: input.reason, note: input.note.trim() },
    caseId: caseId ?? undefined,
  });
}

export async function addClaimNote(claimId: string, input: ClaimNoteInput, caseId: string | null) {
  return callApi<DamageClaim>(`/v1/admin/claims/${encodeURIComponent(claimId)}/notes`, {
    method: "POST",
    body: { text: input.text.trim() },
    caseId: caseId ?? undefined,
  });
}
