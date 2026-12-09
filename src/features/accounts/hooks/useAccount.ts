"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AccountKind } from "../models/Account";
import { selectAccount } from "../store/accountsSelectors";
import { loadAccount } from "../store/accountsThunks";

/** One renter or host account, loaded when the page opens (`caseId`: read for the case staff came from). */
export function useAccount(kind: AccountKind, accountId: string, caseId: string | null = null) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectAccount(state, kind, accountId));
  const load = useCallback(
    () => void dispatch(loadAccount({ kind, accountId, caseId })),
    [dispatch, kind, accountId, caseId],
  );
  useEffect(load, [load]);
  return {
    account: entry?.account ?? null,
    loading: !entry || (entry.status === "loading" && !entry.account),
    failed: entry?.status === "failed" && !entry.account,
    notFound: entry?.error?.status === 404,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}
