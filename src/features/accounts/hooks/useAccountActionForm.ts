"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import type { AccountKind } from "../models/Account";
import { reinstateSchema, restrictSchema, type ReinstateInput, type RestrictInput } from "../schemas/accountSchemas";
import { reinstateAccount, restrictAccount } from "../store/accountsThunks";

type Target = { kind: AccountKind; accountId: string; caseId: string | null };

/** Dialog state shared by the action forms: open, the error banner, and closing after success. */
function useDialog() {
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  return { open, setOpen, errorMessage, setErrorMessage };
}

/** Suspend or terminate the account, with a reason and the statement the account holder receives. */
export function useRestrictForm(target: Target, action: "suspension" | "termination") {
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const form = useForm<RestrictInput>({
    resolver: zodResolver(restrictSchema),
    defaultValues: { reason: undefined, statement: "" },
  });

  const onOpenChange = (next: boolean) => {
    dialog.setOpen(next);
    if (next) {
      form.reset({ reason: undefined, statement: "" });
      dialog.setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    dialog.setErrorMessage(null);
    try {
      await dispatch(restrictAccount({ ...target, action, input })).unwrap();
      toast.success(action === "termination" ? "Account terminated. They were emailed why." : "Account suspended. They were emailed why.");
      dialog.setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      dialog.setErrorMessage(
        (error as ApiError).status === 403
          ? "Only supervisors can terminate accounts."
          : ((error as ApiError).message ?? "That didn't work."),
      );
    }
  });

  return { form, onSubmit, open: dialog.open, onOpenChange, errorMessage: dialog.errorMessage, saving: form.formState.isSubmitting };
}

/** Lift a suspension or termination, with an optional note to the account holder. */
export function useReinstateForm(target: Target) {
  const dispatch = useAppDispatch();
  const dialog = useDialog();
  const form = useForm<ReinstateInput>({ resolver: zodResolver(reinstateSchema), defaultValues: { note: "" } });

  const onOpenChange = (next: boolean) => {
    dialog.setOpen(next);
    if (next) {
      form.reset({ note: "" });
      dialog.setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    dialog.setErrorMessage(null);
    try {
      await dispatch(reinstateAccount({ ...target, input })).unwrap();
      toast.success("Account reinstated. They were emailed.");
      dialog.setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      dialog.setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, open: dialog.open, onOpenChange, errorMessage: dialog.errorMessage, saving: form.formState.isSubmitting };
}
