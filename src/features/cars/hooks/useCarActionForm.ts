"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { removeCarSchema, restoreCarSchema, type RemoveCarInput, type RestoreCarInput } from "../schemas/carSchemas";
import { removeCar, restoreCar } from "../store/carsThunks";

type Target = { listingId: string; caseId: string | null };

/** Take a car off the platform, with the reason and the statement the host receives. */
export function useRemoveCarForm(target: Target) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<RemoveCarInput>({
    resolver: zodResolver(removeCarSchema),
    defaultValues: { reason: undefined, statement: "" },
  });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      form.reset({ reason: undefined, statement: "" });
      setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(removeCar({ ...target, input })).unwrap();
      toast.success("Car removed. The host was emailed why.");
      setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, open, onOpenChange, errorMessage, saving: form.formState.isSubmitting };
}

/** Put a removed car back (not live: the host resumes or publishes it), with an optional note to the host. */
export function useRestoreCarForm(target: Target) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<RestoreCarInput>({ resolver: zodResolver(restoreCarSchema), defaultValues: { note: "" } });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      form.reset({ note: "" });
      setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(restoreCar({ ...target, input })).unwrap();
      toast.success("Car restored. The host was emailed.");
      setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, open, onOpenChange, errorMessage, saving: form.formState.isSubmitting };
}
