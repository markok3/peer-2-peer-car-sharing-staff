"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type {
  AccountKind,
  AccountRestriction,
  AccountSearchPage,
  AccountStatus,
  StaffAccount,
} from "../models/Account";
import { KIND_PATH } from "../models/Account";
import type { ReinstateInput, RestrictInput } from "../schemas/accountSchemas";

// The account modules' staff endpoints (backend `renters` and `hosts`, STAFF; termination SUPERVISOR):
// `/v1/admin/renters|hosts`. A case id, when the action is taken for a case, goes with it to the staff audit log.

const accountPath = (kind: AccountKind, accountId: string) =>
  `/v1/admin/${KIND_PATH[kind]}/${encodeURIComponent(accountId)}`;

type AdminAccountResponse = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  status: AccountStatus;
  restriction: AccountRestriction | null;
  driverLicense?: { verified?: boolean } | null;
  phoneNumber?: string | null;
};

const toAccount = (kind: AccountKind, account: AdminAccountResponse): StaffAccount => ({
  kind,
  id: account.id,
  firstName: account.firstName,
  lastName: account.lastName,
  email: account.email,
  status: account.status,
  restriction: account.restriction ?? null,
  licenseVerified: kind === "RENTER" ? Boolean(account.driverLicense?.verified) : undefined,
  phoneNumber: kind === "HOST" ? (account.phoneNumber ?? null) : undefined,
});

const settle = async (kind: AccountKind, result: Promise<ApiResult<AdminAccountResponse>>) => {
  const settled = await result;
  return settled.ok ? { ok: true as const, data: toAccount(kind, settled.data) } : settled;
};

export async function searchAccounts(
  kind: AccountKind,
  q: string,
  status: AccountStatus | null,
  page: number,
): Promise<ApiResult<AccountSearchPage>> {
  const params = new URLSearchParams({ page: String(page), size: "20" });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  return callApi<AccountSearchPage>(`/v1/admin/${KIND_PATH[kind]}?${params}`);
}

/**
 * The account, with the name of the staff member who restricted it (Support's agents). Reading it is in the staff
 * audit log; `caseId` records it for the case staff came from.
 */
export async function getAccount(
  kind: AccountKind,
  accountId: string,
  caseId: string | null = null,
): Promise<ApiResult<StaffAccount>> {
  const [account, agents] = await Promise.all([
    settle(kind, callApi<AdminAccountResponse>(accountPath(kind, accountId), { caseId: caseId ?? undefined })),
    callApi<{ id: string; displayName: string }[]>("/v1/admin/support/agents"),
  ]);
  if (!account.ok || !account.data.restriction || !agents.ok) {
    return account;
  }
  const decidedBy = account.data.restriction.decidedBy;
  const decidedByName = agents.data.find((agent) => agent.id === decidedBy)?.displayName ?? null;
  return { ok: true, data: { ...account.data, restriction: { ...account.data.restriction, decidedByName } } };
}

export async function restrictAccount(
  kind: AccountKind,
  accountId: string,
  action: "suspension" | "termination",
  input: RestrictInput,
  caseId: string | null,
): Promise<ApiResult<StaffAccount>> {
  return settle(
    kind,
    callApi<AdminAccountResponse>(`${accountPath(kind, accountId)}/${action}`, {
      method: "POST",
      body: { reason: input.reason, statement: input.statement.trim() },
      caseId: caseId ?? undefined,
    }),
  );
}

export async function reinstateAccount(
  kind: AccountKind,
  accountId: string,
  input: ReinstateInput,
  caseId: string | null,
): Promise<ApiResult<StaffAccount>> {
  return settle(
    kind,
    callApi<AdminAccountResponse>(`${accountPath(kind, accountId)}/reinstatement`, {
      method: "POST",
      body: { note: input.note.trim() || null },
      caseId: caseId ?? undefined,
    }),
  );
}
