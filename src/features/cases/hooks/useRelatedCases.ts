"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { aboutKey, type CasesAbout } from "../models/CasesAbout";
import { selectRelatedCases } from "../store/casesSelectors";
import { loadRelatedCases } from "../store/casesThunks";

/** Every case about a car, a trip or a claim, newest first, loaded when its page opens. */
export function useRelatedCases(about: CasesAbout) {
  const dispatch = useAppDispatch();
  const key = aboutKey(about);
  const entry = useAppSelector((state) => selectRelatedCases(state, key));
  const latest = useRef(about);
  useEffect(() => {
    latest.current = about;
  });
  useEffect(() => {
    void dispatch(loadRelatedCases(latest.current));
  }, [dispatch, key]);
  return {
    cases: entry?.cases ?? [],
    loading: !entry || (entry.status === "loading" && entry.cases.length === 0),
    failed: entry?.status === "failed",
  };
}
