"use client";

import { useState, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { entrySchema, type EntryInput } from "../schemas/staffSchemas";
import { postEntry } from "../store/casesThunks";

export type ComposerMode = "reply" | "note";

/**
 * The box under a case: a public reply (sent with what the case becomes next, pending by default) or an internal
 * note. Ctrl/Cmd+Enter sends. Macros fill the text.
 */
export function useEntryComposer(caseId: string, internalCase: boolean) {
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState<ComposerMode>(internalCase ? "note" : "reply");
  const form = useForm<EntryInput>({
    resolver: zodResolver(entrySchema),
    defaultValues: { text: "", then: "PENDING" },
  });

  const onSubmit = form.handleSubmit(async (input) => {
    try {
      await dispatch(postEntry({ caseId, input, note: mode === "note" })).unwrap();
      form.reset({ text: "", then: input.then });
      toast.success(mode === "note" ? "Note added." : "Reply sent.");
    } catch (error) {
      applyServerErrors(form, error);
      toast.error((error as ApiError).message ?? "Not sent. Try again.");
    }
  });

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void onSubmit();
    }
  };

  const insert = (text: string) => {
    const current = form.getValues("text");
    form.setValue("text", current.trim() === "" ? text : `${current}\n\n${text}`, { shouldDirty: true });
  };

  return {
    form,
    onSubmit,
    onKeyDown,
    insert,
    mode: internalCase ? "note" : mode,
    setMode,
    canReply: !internalCase,
    sending: form.formState.isSubmitting,
  };
}
