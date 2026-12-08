"use server";

import type { ApiResult } from "@/lib/api/apiResult";
import { callApi } from "@/lib/api/serverApi";
import type { HostEarning, HostMoney } from "../models/HostMoney";

// Balances' staff endpoints (STAFF, read-only): `/v1/admin/balances/**`. Each read is in the staff audit log.

/** A host's balance, payout account, latest earnings and payouts. */
export async function getHostMoney(hostId: string): Promise<ApiResult<HostMoney>> {
  return callApi<HostMoney>(`/v1/admin/balances/hosts/${encodeURIComponent(hostId)}`);
}

/** What the host earns from one trip: the trip itself and any damage claim the renter paid. */
export async function getTripEarnings(bookingId: string): Promise<ApiResult<HostEarning[]>> {
  return callApi<HostEarning[]>(`/v1/admin/balances/earnings?bookingId=${encodeURIComponent(bookingId)}`);
}
