"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { claimNoteSchema, decideClaimSchema, type ClaimNoteInput, type DecideClaimInput } from "../schemas/claimSchemas";
import { addClaimNote, decideClaim } from "../store/claimsThunks";

type Target = { claimId: string; caseId: string | null };

/** Staff decide a claim under review; both sides are emailed the decision and the note. */
export function useDecideClaimForm(target: Target & { claimed: number }) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const empty = { approvedAmount: "", reason: undefined, note: "" } as unknown as DecideClaimInput;
  const form = useForm<DecideClaimInput>({ resolver: zodResolver(decideClaimSchema(target.claimed)), defaultValues: empty });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      form.reset(empty);
      setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(decideClaim({ ...target, input })).unwrap();
      toast.success("Claim decided. The host and the renter were emailed.");
      setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, open, onOpenChange, errorMessage, saving: form.formState.isSubmitting };
}

/** A staff note on the claim's timeline. */
export function useClaimNoteForm(target: Target) {
  const dispatch = useAppDispatch();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<ClaimNoteInput>({ resolver: zodResolver(claimNoteSchema), defaultValues: { text: "" } });

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(addClaimNote({ ...target, input })).unwrap();
      form.reset({ text: "" });
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, errorMessage, saving: form.formState.isSubmitting };
}
