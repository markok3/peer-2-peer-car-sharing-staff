"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type { CasePriority, CaseStatus, RequesterKind } from "../models/caseEnums";
import type { CaseQueue } from "../models/CaseQueue";
import { aboutQuery, type CasesAbout } from "../models/CasesAbout";
import type {
  Agent,
  RequesterAccount,
  StaffCase,
  StaffCaseSummary,
  StaffEntry,
  StaffEntryPage,
  SupportStats,
} from "../models/StaffCase";
import type { EntryInput, OpenCaseInput } from "../schemas/staffSchemas";

// Support's staff API (backend module `support`, STAFF only): `/v1/admin/support/**`, plus the account modules' staff
// endpoints for the requester panel.

const casePath = (caseId: string) => `/v1/admin/support/cases/${encodeURIComponent(caseId)}`;

/** A queue and the numbers strip, in one round trip. */
export async function getQueue(
  queue: CaseQueue,
): Promise<ApiResult<{ cases: StaffCaseSummary[]; stats: SupportStats }>> {
  const [cases, stats] = await Promise.all([
    callApi<StaffCaseSummary[]>(`/v1/admin/support/cases?queue=${queue}`),
    callApi<SupportStats>("/v1/admin/support/stats"),
  ]);
  if (!cases.ok) {
    return cases;
  }
  if (!stats.ok) {
    return stats;
  }
  return { ok: true, data: { cases: cases.data, stats: stats.data } };
}

/** A case with the latest page of its thread (notes included). */
export async function getCase(caseId: string): Promise<ApiResult<{ supportCase: StaffCase; page: StaffEntryPage }>> {
  const [supportCase, page] = await Promise.all([
    callApi<StaffCase>(casePath(caseId)),
    callApi<StaffEntryPage>(`${casePath(caseId)}/entries`),
  ]);
  if (!supportCase.ok) {
    return supportCase;
  }
  if (!page.ok) {
    return page;
  }
  return { ok: true, data: { supportCase: supportCase.data, page: page.data } };
}

export async function getOlderEntries(caseId: string, before: number) {
  return callApi<StaffEntryPage>(`${casePath(caseId)}/entries?before=${before}`);
}

/**
 * The requester's account and their other cases, for the side panel. Reading the account is in the staff audit log;
 * `caseId` records it for the case staff read it for.
 */
export async function getRequester(
  kind: RequesterKind,
  requesterId: string,
  caseId: string | null = null,
): Promise<ApiResult<{ account: RequesterAccount | null; cases: StaffCaseSummary[] }>> {
  const path = kind === "HOST" ? "/v1/admin/hosts/" : "/v1/admin/renters/";
  const [account, cases] = await Promise.all([
    callApi<
      RequesterAccount & { driverLicense?: { verified?: boolean } | null; licenseCheck?: { status?: string } | null }
    >(`${path}${encodeURIComponent(requesterId)}`, { caseId: caseId ?? undefined }),
    callApi<StaffCaseSummary[]>(
      `/v1/admin/support/cases?requesterKind=${kind}&requesterId=${encodeURIComponent(requesterId)}`,
    ),
  ]);
  if (!cases.ok) {
    return cases;
  }
  const accountData = account.ok
    ? {
        id: account.data.id,
        firstName: account.data.firstName,
        lastName: account.data.lastName,
        email: account.data.email,
        status: account.data.status,
        licenseVerified: kind === "RENTER" ? Boolean(account.data.driverLicense?.verified) : undefined,
        phoneNumber: kind === "HOST" ? (account.data.phoneNumber ?? null) : undefined,
      }
    : null;
  return { ok: true, data: { account: accountData, cases: cases.data } };
}

/** Every case about a car or a trip (support v6) or following a damage claim (claims v2), newest first. */
export async function getRelatedCases(about: CasesAbout) {
  const { param, id } = aboutQuery(about);
  return callApi<StaffCaseSummary[]>(`/v1/admin/support/cases?${param}=${encodeURIComponent(id)}`);
}

export async function getAgents() {
  return callApi<Agent[]>("/v1/admin/support/agents");
}

export async function reply(caseId: string, input: EntryInput) {
  return callApi<StaffEntry>(`${casePath(caseId)}/replies`, {
    method: "POST",
    body: { text: input.text.trim() || null, then: input.then, photoIds: input.photoIds },
  });
}

export async function addNote(caseId: string, text: string, photoIds: string[]) {
  return callApi<StaffEntry>(`${casePath(caseId)}/notes`, {
    method: "POST",
    body: { text: text.trim() || null, photoIds },
  });
}

export async function assign(caseId: string, agentId: string | null) {
  return callApi<StaffCase>(`${casePath(caseId)}/assignee`, { method: "PUT", body: { agentId } });
}

export async function setPriority(caseId: string, priority: CasePriority) {
  return callApi<StaffCase>(`${casePath(caseId)}/priority`, { method: "PUT", body: { priority } });
}

export async function setStatus(caseId: string, status: CaseStatus) {
  return callApi<StaffCase>(`${casePath(caseId)}/status`, { method: "PUT", body: { status } });
}

export async function openCase(input: OpenCaseInput) {
  return callApi<StaffCase>("/v1/admin/support/cases", {
    method: "POST",
    body: {
      requesterKind: input.requesterKind,
      requesterId: input.requesterId,
      topic: input.topic,
      subject: input.subject.trim(),
      bookingId: input.bookingId === "" ? null : input.bookingId,
      listingId: input.listingId === "" ? null : input.listingId,
      message: input.message.trim(),
    },
  });
}
