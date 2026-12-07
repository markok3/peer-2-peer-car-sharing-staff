"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { usePolling } from "@/hooks/usePolling";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { CasePriority, CaseStatus } from "../models/caseEnums";
import { selectAgents, selectCase } from "../store/casesSelectors";
import { changeCase, loadAgents, loadCase, loadOlderEntries } from "../store/casesThunks";

/** A case in the console: polled every 5 seconds; assignee, priority and status changes. */
export function useStaffCase(caseId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectCase(state, caseId));
  const agents = useAppSelector(selectAgents);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => void dispatch(loadCase({ caseId })), [dispatch, caseId]);
  const poll = useCallback(() => void dispatch(loadCase({ caseId, silent: true })), [dispatch, caseId]);
  useEffect(load, [load]);
  useEffect(() => void dispatch(loadAgents()), [dispatch]);
  usePolling(poll, 5_000);

  const change = useCallback(
    async (change: Parameters<typeof changeCase>[0]["change"], done: string) => {
      setSaving(true);
      try {
        await dispatch(changeCase({ caseId, change })).unwrap();
        toast.success(done);
      } catch (error) {
        toast.error((error as ApiError).message ?? "That didn't work. Try again.");
      } finally {
        setSaving(false);
      }
    },
    [dispatch, caseId],
  );

  const oldestSequence = entry?.oldestSequence ?? null;
  const loadOlder = useCallback(() => {
    if (oldestSequence) {
      void dispatch(loadOlderEntries({ caseId, before: oldestSequence }));
    }
  }, [dispatch, caseId, oldestSequence]);

  return {
    supportCase: entry?.supportCase ?? null,
    entries: entry?.entries ?? [],
    hasMore: entry?.hasMore ?? false,
    loadingOlder: entry?.loadingOlder ?? false,
    failed: entry?.status === "failed",
    notFound: entry?.error?.status === 404,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
    loadOlder,
    agents,
    saving,
    assign: (agentId: string | null) => change({ kind: "assignee", agentId }, agentId ? "Assigned." : "Unassigned."),
    setPriority: (priority: CasePriority) => change({ kind: "priority", priority }, "Priority changed."),
    setStatus: (status: CaseStatus) => change({ kind: "status", status }, "Status changed."),
  };
}
