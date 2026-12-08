"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectTrip, selectTripList } from "../store/tripsSelectors";
import { filterKey, loadTrip, loadTripList, type TripFilter } from "../store/tripsThunks";

/** One trip with its payment and inspections, loaded when the page opens. */
export function useTrip(bookingId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectTrip(state, bookingId));
  const load = useCallback(() => void dispatch(loadTrip(bookingId)), [dispatch, bookingId]);
  useEffect(load, [load]);
  return {
    trip: entry?.trip ?? null,
    loading: !entry || (entry.status === "loading" && !entry.trip),
    failed: entry?.status === "failed" && !entry.trip,
    notFound: entry?.error?.status === 404,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}

/** A car's, a renter's or a host's latest trips, for their pages. */
export function useTripList(filter: TripFilter) {
  const dispatch = useAppDispatch();
  const key = filterKey(filter);
  const entry = useAppSelector((state) => selectTripList(state, key));
  const { bookingId, renterId, hostId, listingId } = filter;
  useEffect(() => {
    void dispatch(loadTripList({ bookingId, renterId, hostId, listingId }));
  }, [dispatch, bookingId, renterId, hostId, listingId]);
  return {
    trips: entry?.result?.items ?? [],
    total: entry?.result?.totalItems ?? 0,
    loading: !entry || (entry.status === "loading" && !entry.result),
    failed: entry?.status === "failed",
  };
}
