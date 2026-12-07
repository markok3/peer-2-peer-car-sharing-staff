"use client";

import { useCallback, useEffect } from "react";
import { usePolling } from "@/hooks/usePolling";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { CaseQueue } from "../models/CaseQueue";
import { selectQueue, selectStats } from "../store/casesSelectors";
import { loadQueue } from "../store/casesThunks";

/** A queue and the numbers strip, refreshed every 15 seconds while the tab is visible. */
export function useQueue(queue: CaseQueue) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectQueue(state, queue));
  const stats = useAppSelector(selectStats);
  const load = useCallback(() => void dispatch(loadQueue({ queue })), [dispatch, queue]);
  const poll = useCallback(() => void dispatch(loadQueue({ queue, silent: true })), [dispatch, queue]);

  useEffect(load, [load]);
  usePolling(poll, 15_000);

  return {
    cases: entry?.cases ?? [],
    stats,
    loading: !entry || (entry.status === "loading" && entry.cases.length === 0),
    failed: entry?.status === "failed",
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}
