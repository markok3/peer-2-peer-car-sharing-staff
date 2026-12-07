"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import type { Macro } from "../models/Macro";
import { macroSchema, type MacroInput } from "../schemas/macroSchema";
import { saveMacro } from "../store/macrosThunks";

/** Create a macro (no `macro`) or change one, in a dialog. */
export function useMacroForm(macro: Macro | null) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<MacroInput>({
    resolver: zodResolver(macroSchema),
    defaultValues: { title: macro?.title ?? "", body: macro?.body ?? "" },
  });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      form.reset({ title: macro?.title ?? "", body: macro?.body ?? "" });
      setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(saveMacro({ macroId: macro?.id ?? null, input })).unwrap();
      toast.success(macro ? "Macro saved." : "Macro added.");
      setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "The macro couldn't be saved.");
    }
  });

  return { form, onSubmit, errorMessage, open, onOpenChange, saving: form.formState.isSubmitting };
}
