"use client";

import { useRef } from "react";
import { ImagePlus, Lock, SendHorizontal } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MacroPicker } from "@/features/macros";
import { cn } from "@/lib/utils";
import { useEntryComposer, type ComposerMode } from "../hooks/useEntryComposer";
import { REPLY_THEN, STATUS } from "../models/caseEnums";
import { ComposerPhotos } from "./ComposerPhotos";

type EntryComposerProps = {
  caseId: string;
  /** Notes only, and why: an internal case, or the account was closed. `null`: replies allowed. */
  notesOnlyBecause: string | null;
  requesterName: string;
};

/** Reply to the requester (and what the case becomes) or add an internal note, with photos; macros fill in the text. */
export function EntryComposer({ caseId, notesOnlyBecause, requesterName }: EntryComposerProps) {
  const composer = useEntryComposer(caseId, notesOnlyBecause !== null);
  const note = composer.mode === "note";
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <form
      noValidate
      onSubmit={composer.onSubmit}
      className={cn("flex shrink-0 flex-col gap-2 border-t p-3", note ? "bg-warning-soft/40" : "bg-card")}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {composer.canReply ? (
          <Tabs value={composer.mode} onValueChange={(value) => composer.setMode(value as ComposerMode)}>
            <TabsList>
              <TabsTrigger value="reply">Reply to {requesterName}</TabsTrigger>
              <TabsTrigger value="note">
                <Lock /> Internal note
              </TabsTrigger>
            </TabsList>
          </Tabs>
        ) : (
          <span className="flex items-center gap-1 text-body-sm text-muted-foreground">
            <Lock className="size-4" aria-hidden="true" /> {notesOnlyBecause}
          </span>
        )}
        {!note && <MacroPicker onPick={composer.insert} />}
      </div>
      {composer.photos.length > 0 && (
        <ComposerPhotos
          photos={composer.photos}
          rejectedCount={composer.rejectedCount}
          onRemove={composer.removePhoto}
        />
      )}
      <Controller
        name="text"
        control={composer.form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-1">
            <Textarea
              {...field}
              rows={2}
              aria-label={note ? "Internal note" : `Reply to ${requesterName}`}
              aria-invalid={fieldState.invalid}
              placeholder={note ? "Only staff see notes." : `Write to ${requesterName}. Ctrl+Enter sends.`}
              onKeyDown={composer.onKeyDown}
              onPaste={composer.onPaste}
              className="max-h-48 min-h-16 resize-none"
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(event) => {
            void composer.addPhotos(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="mr-auto"
          aria-label="Add photos"
          title="Add photos (or paste them)"
          onClick={() => fileInput.current?.click()}
        >
          <ImagePlus />
        </Button>
        {!note && (
          <Controller
            name="then"
            control={composer.form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-48 xl:w-56" aria-label="After sending, set the case to">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPLY_THEN.map((status) => (
                    <SelectItem key={status} value={status}>
                      Then: {STATUS[status].label.toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}
        <Button type="submit" variant={note ? "outline" : "default"} disabled={composer.sending || composer.uploading}>
          {composer.sending ? <Spinner /> : note ? <Lock /> : <SendHorizontal />} {note ? "Add note" : "Send reply"}
        </Button>
      </div>
    </form>
  );
}
