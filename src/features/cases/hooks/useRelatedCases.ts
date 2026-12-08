"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { aboutKey, type CasesAbout } from "../models/CasesAbout";
import { selectRelatedCases } from "../store/casesSelectors";
import { loadRelatedCases } from "../store/casesThunks";

/** Every case about a car or a trip, newest first, loaded when its page opens. */
export function useRelatedCases(about: CasesAbout) {
  const dispatch = useAppDispatch();
  const listingId = "listingId" in about ? about.listingId : null;
  const bookingId = "bookingId" in about ? about.bookingId : null;
  const entry = useAppSelector((state) => selectRelatedCases(state, aboutKey(about)));
  useEffect(() => {
    void dispatch(loadRelatedCases(listingId ? { listingId } : { bookingId: bookingId ?? "" }));
  }, [dispatch, listingId, bookingId]);
  return {
    cases: entry?.cases ?? [],
    loading: !entry || (entry.status === "loading" && entry.cases.length === 0),
    failed: entry?.status === "failed",
  };
}
