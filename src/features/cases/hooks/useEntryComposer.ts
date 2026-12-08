"use client";

import { useCallback, useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useImageUpload } from "@/features/media";
import { applyServerErrors } from "@/lib/forms/applyServerErrors";
import type { ApiError } from "@/models/ApiError";
import { useAppDispatch } from "@/store/hooks";
import { entrySchema, type EntryInput } from "../schemas/staffSchemas";
import { postEntry } from "../store/casesThunks";

export type ComposerMode = "reply" | "note";

/** A photo going with the next reply or note: uploading to Media, ready, or refused by Media. */
export type ComposerPhoto = {
  key: string;
  previewUrl: string;
  status: "uploading" | "ready" | "rejected";
  imageId: string | null;
};

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTOS = 10;

/**
 * The box under a case: a public reply (sent with what the case becomes next, pending by default) or an internal
 * note, with photos (picked or pasted; uploaded to Media at once as public images, so the requester can see them).
 * Ctrl/Cmd+Enter sends. Macros fill the text.
 */
export function useEntryComposer(caseId: string, internalCase: boolean) {
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState<ComposerMode>(internalCase ? "note" : "reply");
  const form = useForm<EntryInput>({
    resolver: zodResolver(entrySchema),
    defaultValues: { text: "", then: "PENDING", photoIds: [] },
  });
  const { upload } = useImageUpload("PUBLIC");
  const [photos, setPhotos] = useState<ComposerPhoto[]>([]);
  const photosRef = useRef(photos);
  const uploading = photos.some((photo) => photo.status === "uploading");

  useEffect(() => {
    photosRef.current = photos;
    const ready = photos.flatMap((photo) => (photo.status === "ready" && photo.imageId ? [photo.imageId] : []));
    form.setValue("photoIds", ready, { shouldValidate: form.formState.isSubmitted });
  }, [form, photos]);

  const addPhotos = useCallback(
    async (files: File[]) => {
      const images = files.filter((file) => PHOTO_TYPES.includes(file.type));
      if (images.length < files.length) {
        toast.error("Only JPEG, PNG or WebP photos can be sent.");
      }
      const room = MAX_PHOTOS - photosRef.current.filter((photo) => photo.status !== "rejected").length;
      const picked = images.slice(0, Math.max(0, room));
      if (images.length > picked.length) {
        toast.error(`Send up to ${MAX_PHOTOS} photos at a time.`);
      }
      if (picked.length === 0) {
        return;
      }
      const added: ComposerPhoto[] = picked.map((file) => ({
        key: crypto.randomUUID(),
        previewUrl: URL.createObjectURL(file),
        status: "uploading",
        imageId: null,
      }));
      setPhotos((current) => [...current, ...added]);
      const uploaded = await upload(picked);
      if (uploaded.length === 0) {
        toast.error("The photos couldn't be uploaded. Try again.");
      }
      uploaded.forEach((image) => URL.revokeObjectURL(image.previewUrl));
      setPhotos((current) =>
        current.map((photo) => {
          const index = added.findIndex((candidate) => candidate.key === photo.key);
          if (index < 0) {
            return photo;
          }
          const result = uploaded[index];
          return result?.status === "READY"
            ? { ...photo, status: "ready", imageId: result.id }
            : { ...photo, status: "rejected", imageId: result?.id ?? null };
        }),
      );
    },
    [upload],
  );

  const removePhoto = useCallback((key: string) => {
    setPhotos((current) => {
      current.filter((photo) => photo.key === key).forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
      return current.filter((photo) => photo.key !== key);
    });
  }, []);

  const onSubmit = form.handleSubmit(async (input) => {
    if (uploading) {
      toast.info("Wait until the photos are uploaded.");
      return;
    }
    try {
      await dispatch(postEntry({ caseId, input, note: mode === "note" })).unwrap();
      form.reset({ text: "", then: input.then, photoIds: [] });
      photos.forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
      setPhotos([]);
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

  const onPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData.files);
    if (files.length > 0) {
      event.preventDefault();
      void addPhotos(files);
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
    onPaste,
    insert,
    mode: internalCase ? "note" : mode,
    setMode,
    canReply: !internalCase,
    photos,
    addPhotos,
    removePhoto,
    uploading,
    rejectedCount: photos.filter((photo) => photo.status === "rejected").length,
    sending: form.formState.isSubmitting,
  };
}
