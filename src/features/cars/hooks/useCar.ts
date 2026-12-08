"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCar, selectHostCars } from "../store/carsSelectors";
import { loadCar, loadHostCars } from "../store/carsThunks";

/** One car with its damage register, loaded when the page opens. */
export function useCar(listingId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectCar(state, listingId));
  const load = useCallback(() => void dispatch(loadCar(listingId)), [dispatch, listingId]);
  useEffect(load, [load]);
  return {
    car: entry?.car ?? null,
    damage: entry?.damage ?? [],
    loading: !entry || (entry.status === "loading" && !entry.car),
    failed: entry?.status === "failed" && !entry.car,
    notFound: entry?.error?.status === 404,
    errorMessage: entry?.error?.message ?? null,
    retry: load,
  };
}

/** A host's cars, newest first, for their account page. */
export function useHostCars(hostId: string) {
  const dispatch = useAppDispatch();
  const entry = useAppSelector((state) => selectHostCars(state, hostId));
  useEffect(() => {
    void dispatch(loadHostCars(hostId));
  }, [dispatch, hostId]);
  return {
    cars: entry?.result?.items ?? [],
    total: entry?.result?.totalItems ?? 0,
    loading: !entry || (entry.status === "loading" && !entry.result),
    failed: entry?.status === "failed",
  };
}
