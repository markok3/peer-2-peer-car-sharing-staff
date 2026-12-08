"use client";

import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AccountKind } from "../models/Account";
import { accountSearchSchema, type AccountSearchInput } from "../schemas/accountSchemas";
import { selectAccountSearch } from "../store/accountsSelectors";
import { searchAccounts, type AccountQuery } from "../store/accountsThunks";

/** Search renters or hosts by name, email or id; the last search stays when staff come back to the page. */
export function useAccountSearch() {
  const dispatch = useAppDispatch();
  const search = useAppSelector(selectAccountSearch);
  const form = useForm<AccountSearchInput>({
    resolver: zodResolver(accountSearchSchema),
    defaultValues: { q: search.query.q, status: search.query.status ?? "ALL" },
  });

  const run = useCallback((query: AccountQuery) => void dispatch(searchAccounts(query)), [dispatch]);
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
    query: search.query,
    result: search.result,
    loading: search.status === "idle" || search.status === "loading",
    failed: search.status === "failed",
    errorMessage: search.error?.message ?? null,
    setKind: (kind: AccountKind) => run({ ...search.query, kind, page: 0 }),
    goToPage: (page: number) => run({ ...search.query, page }),
    retry: () => run(search.query),
  };
}
