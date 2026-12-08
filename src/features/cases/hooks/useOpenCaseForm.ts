"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import type { CaseTopic, RequesterKind } from "../models/caseEnums";
import { openCaseSchema, type OpenCaseInput } from "../schemas/staffSchemas";
import { openCase } from "../store/casesThunks";

/** Who the case is for and what it is about, fixed when it is opened from a car's or a trip's page. */
export type OpenCasePreset = {
  requesterKind: RequesterKind;
  requesterId: string;
  requesterName?: string | null;
  topic?: CaseTopic;
  listingId?: string;
  bookingId?: string;
};

const defaultsOf = (preset?: OpenCasePreset): OpenCaseInput =>
  ({
    requesterKind: preset?.requesterKind ?? "RENTER",
    requesterId: preset?.requesterId ?? "",
    topic: preset?.topic,
    subject: "",
    bookingId: preset?.bookingId ?? "",
    listingId: preset?.listingId ?? "",
    message: "",
  }) as OpenCaseInput;

/** "Open a case" for a renter or host who called or emailed: it is assigned to me and goes to its page. */
export function useOpenCaseForm(preset?: OpenCasePreset) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<OpenCaseInput>({
    resolver: zodResolver(openCaseSchema),
    defaultValues: defaultsOf(preset),
  });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      form.reset(defaultsOf(preset));
      setErrorMessage(null);
    }
  };
  const kind = useWatch({ control: form.control, name: "requesterKind" });

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      const created = await dispatch(openCase(input)).unwrap();
      toast.success("Case opened.");
      setOpen(false);
      router.push(`/cases/${created.id}`);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "The case couldn't be opened.");
    }
  });

  return { form, onSubmit, errorMessage, open, onOpenChange, kind, saving: form.formState.isSubmitting };
}
