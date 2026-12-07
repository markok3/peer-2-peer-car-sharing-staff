"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { openCaseSchema, type OpenCaseInput } from "../schemas/staffSchemas";
import { openCase } from "../store/casesThunks";

/** "Open a case" for a renter or host who called or emailed: it is assigned to me and goes to its page. */
export function useOpenCaseForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const form = useForm<OpenCaseInput>({
    resolver: zodResolver(openCaseSchema),
    defaultValues: { requesterKind: "RENTER", requesterId: "", subject: "", bookingId: "", message: "" },
  });
  const kind = useWatch({ control: form.control, name: "requesterKind" });

  const onSubmit = form.handleSubmit(async (input) => {
    setErrorMessage(null);
    try {
      const created = await dispatch(openCase(input)).unwrap();
      toast.success("Case opened.");
      setOpen(false);
      form.reset();
      router.push(`/cases/${created.id}`);
    } catch (error) {
      applyServerErrors(form, error);
      setErrorMessage((error as ApiError).message ?? "The case couldn't be opened.");
    }
  });

  return { form, onSubmit, errorMessage, open, setOpen, kind, saving: form.formState.isSubmitting };
}
