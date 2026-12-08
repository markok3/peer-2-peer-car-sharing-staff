"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AuditFilter } from "../models/StaffAction";
import { selectAuditLog } from "../store/auditSelectors";
import { loadAuditLog } from "../store/auditThunks";

/** A page of the audit log for one filter; loads page 0 when the filter changes. */
export function useAuditLog(filter: AuditFilter) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectAuditLog(state, filter));
  const { staffId, targetId, caseId, kind } = filter;
  const load = useCallback(
    (page: number) => void dispatch(loadAuditLog({ filter: { staffId, targetId, caseId, kind }, page })),
    [dispatch, staffId, targetId, caseId, kind],
  );
  useEffect(() => load(0), [load]);
  return {
    result: entry?.result ?? null,
    loading: !entry || entry.status === "loading",
    failed: entry?.status === "failed",
    forbidden: entry?.error?.status === 403,
    errorMessage: entry?.error?.message ?? null,
    goToPage: load,
    retry: () => load(entry?.result?.page ?? 0),
  };
}
