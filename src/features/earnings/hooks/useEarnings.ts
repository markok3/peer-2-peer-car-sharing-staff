"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectHostMoney, selectTripEarnings } from "../store/earningsSelectors";
import { loadHostMoney, loadTripEarnings } from "../store/earningsThunks";

/** A host's balance, payout account, earnings and payouts, read each time the page opens. */
export function useHostMoney(hostId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectHostMoney(state, hostId));
  useEffect(() => {
    void dispatch(loadHostMoney(hostId));
  }, [dispatch, hostId]);
  return {
    money: entry?.money ?? null,
    loading: !entry || (entry.status === "loading" && !entry.money),
    failed: entry?.status === "failed" && !entry.money,
  };
}

/** What the host earns from one trip (and its damage claim), read each time the page opens. */
export function useTripEarnings(bookingId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectTripEarnings(state, bookingId));
  useEffect(() => {
    void dispatch(loadTripEarnings(bookingId));
  }, [dispatch, bookingId]);
  return {
    earnings: entry?.earnings ?? [],
    loading: !entry || (entry.status === "loading" && !entry.earnings),
    failed: entry?.status === "failed" && !entry.earnings,
  };
}
