"use client";

import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { tripSearchSchema, type TripSearchInput } from "../schemas/tripSchemas";
import { selectTripSearch } from "../store/tripsSelectors";
import { searchTrips, type TripQuery } from "../store/tripsThunks";

/** Every trip on the platform, latest pick-up first, by booking id and status; the last search stays. */
export function useTripSearch() {
  const dispatch = useAppDispatch();
  const search = useAppSelector(selectTripSearch);
  const form = useForm<TripSearchInput>({
    resolver: zodResolver(tripSearchSchema),
    defaultValues: { bookingId: search.query.bookingId, status: search.query.status ?? "ALL" },
  });

  const run = useCallback((query: TripQuery) => void dispatch(searchTrips(query)), [dispatch]);
  useEffect(() => {
    if (search.status === "idle") {
      run(search.query);
    }
  }, [search.status, search.query, run]);

  const onSubmit = form.handleSubmit(({ bookingId, status }) =>
    run({ bookingId: bookingId.trim(), status: status === "ALL" ? null : status, page: 0 }),
  );

  return {
    form,
    onSubmit,
    result: search.result,
    loading: search.status === "idle" || search.status === "loading",
    failed: search.status === "failed",
    errorMessage: search.error?.message ?? null,
    goToPage: (page: number) => run({ ...search.query, page }),
    retry: () => run(search.query),
  };
}
