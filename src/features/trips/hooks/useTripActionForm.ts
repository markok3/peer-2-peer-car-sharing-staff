"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { cancelTripSchema, goodwillSchema, type CancelTripInput, type GoodwillInput } from "../schemas/tripSchemas";
import { cancelTrip, refundGoodwill } from "../store/tripsThunks";

type Target = { bookingId: string; caseId: string | null };

/** Our team cancels a confirmed trip: the renter gets everything back and both sides are emailed. */
export function useCancelTripForm(target: Target) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const empty = { reason: undefined, message: "" } as unknown as CancelTripInput;
  const form = useForm<CancelTripInput>({ resolver: zodResolver(cancelTripSchema), defaultValues: empty });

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
      await dispatch(cancelTrip({ ...target, input })).unwrap();
      toast.success("Trip cancelled. The renter gets everything back; both were emailed.");
      setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, open, onOpenChange, errorMessage, saving: form.formState.isSubmitting };
}

/** Pays part of a charged trip back to the renter as goodwill, up to what can still go back. */
export function useGoodwillForm(target: Target & { paymentId: string; max: number }) {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<GoodwillInput>({
    resolver: zodResolver(goodwillSchema(target.max)),
    defaultValues: { amount: "", note: "" },
  });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      form.reset({ amount: "", note: "" });
      setErrorMessage(null);
    }
  };

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      await dispatch(refundGoodwill({ ...target, input })).unwrap();
      toast.success("Refund sent to the renter's card.");
      setOpen(false);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "That didn't work.");
    }
  });

  return { form, onSubmit, open, onOpenChange, errorMessage, saving: form.formState.isSubmitting };
}
