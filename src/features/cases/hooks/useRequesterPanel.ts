"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { RequesterKind } from "../models/caseEnums";
import { selectRequester } from "../store/casesSelectors";
import { loadRequester } from "../store/casesThunks";

/** The requester's account and other cases, for the side panel of a case. */
export function useRequesterPanel(kind: RequesterKind, requesterId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectRequester(state, kind, requesterId));
  useEffect(() => {
    void dispatch(loadRequester({ kind, requesterId }));
  }, [dispatch, kind, requesterId]);
  return {
    account: entry?.account ?? null,
    cases: entry?.cases ?? [],
    loading: !entry || entry.status === "loading",
    failed: entry?.status === "failed",
  };
}
