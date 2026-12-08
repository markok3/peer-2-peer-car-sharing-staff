"use client";

import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { carSearchSchema, type CarSearchInput } from "../schemas/carSchemas";
import { selectCarSearch } from "../store/carsSelectors";
import { searchCars, type CarQuery } from "../store/carsThunks";

/** Search every car on the platform by make, model, city or id; the last search stays when staff come back. */
export function useCarSearch() {
  const dispatch = useAppDispatch();
  const search = useAppSelector(selectCarSearch);
  const form = useForm<CarSearchInput>({
    resolver: zodResolver(carSearchSchema),
    defaultValues: { q: search.query.q, status: search.query.status ?? "ALL" },
  });

  const run = useCallback((query: CarQuery) => void dispatch(searchCars(query)), [dispatch]);
  useEffect(() => {
    if (search.status === "idle") {
      run(search.query);
    }
  }, [search.status, search.query, run]);

  const onSubmit = form.handleSubmit(({ q, status }) =>
    run({ ...search.query, q: q.trim(), status: status === "ALL" ? null : status, page: 0 }),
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
