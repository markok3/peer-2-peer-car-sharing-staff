"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { aboutKey, type ClaimQueue, type ClaimsAbout } from "../models/Claim";
import { selectClaim, selectClaimQueue, selectClaimsAbout } from "../store/claimsSelectors";
import { loadClaim, loadClaimQueue, loadClaimsAbout } from "../store/claimsThunks";

/** The Claims page: one queue at a time, with the counts of the two that wait. */
export function useClaimQueue() {
  const dispatch = useAppDispatch();
  const queue = useAppSelector(selectClaimQueue);
  const show = useCallback((next: ClaimQueue) => void dispatch(loadClaimQueue(next)), [dispatch]);
  useEffect(() => {
    if (queue.status === "idle") {
      show(queue.queue);
    }
  }, [queue.status, queue.queue, show]);
  return {
    queue: queue.queue,
    claims: queue.claims,
    stats: queue.stats,
    loading: queue.status === "idle" || (queue.status === "loading" && !queue.claims),
    failed: queue.status === "failed",
    errorMessage: queue.error?.message ?? null,
    show,
    retry: () => show(queue.queue),
  };
}

/** One claim, loaded when the page opens. */
export function useClaim(claimId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectClaim(state, claimId));
  const load = useCallback(() => void dispatch(loadClaim(claimId)), [dispatch, claimId]);
  useEffect(load, [load]);
  return {
    claim: entry?.claim ?? null,
    loading: !entry || (entry.status === "loading" && !entry.claim),
    failed: entry?.status === "failed" && !entry.claim,
    notFound: entry?.error?.status === 404,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}

/** A car's, a trip's, a host's or a renter's claims, newest first. */
export function useClaimsAbout(about: ClaimsAbout) {
  const dispatch = useAppDispatch();
  const key = aboutKey(about);
  const entry = useAppSelector((state) => selectClaimsAbout(state, key));
  useEffect(() => {
    const [name, value] = key.split(":");
    void dispatch(loadClaimsAbout({ [name]: value } as ClaimsAbout));
  }, [dispatch, key]);
  return {
    claims: entry?.claims ?? [],
    loading: !entry || (entry.status === "loading" && !entry.claims),
    failed: entry?.status === "failed",
  };
}
