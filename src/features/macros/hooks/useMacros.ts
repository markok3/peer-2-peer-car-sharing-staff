"use client";

import { useCallback, useEffect } from "react";
import { toast } from "sonner";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectMacros } from "../store/macrosSelectors";
import { loadMacros, retireMacro } from "../store/macrosThunks";

/** The active macros (loaded once per tab, again on retry). */
export function useMacros() {
  const dispatch = useAppDispatch();
  const macros = useAppSelector(selectMacros);
  const load = useCallback(() => void dispatch(loadMacros()), [dispatch]);
  useEffect(() => {
    if (macros.status === "idle") {
      load();
    }
  }, [macros.status, load]);

  const retire = useCallback(
    async (macroId: string) => {
      try {
        await dispatch(retireMacro(macroId)).unwrap();
        toast.success("Macro retired.");
      } catch (error) {
        toast.error((error as ApiError).message ?? "That didn't work.");
      }
    },
    [dispatch],
  );

  return {
    macros: macros.items,
    loading: macros.status === "idle" || macros.status === "loading",
    failed: macros.status === "failed",
    errorMessage: macros.error?.message ?? null,
    retry: load,
    retire,
  };
}
