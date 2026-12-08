"use client";

import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useOpenCaseForm, type OpenCasePreset } from "../hooks/useOpenCaseForm";
import { KIND, TOPIC, topicsFor } from "../models/caseEnums";

type OpenCaseDialogProps = {
  /** Opened from a car's or a trip's page: the account and what it is about are fixed. */
  preset?: OpenCasePreset;
  trigger?: ReactNode;
  /** What the case will be about, in words ("about the Tesla Model 3, trip 3 to 7 Dec"). */
  aboutLabel?: string;
};

/** "Open a case" for a renter or host who reached us another way; the first message goes to them in the app. */
export function OpenCaseDialog({ preset, trigger, aboutLabel }: OpenCaseDialogProps = {}) {
  const view = useOpenCaseForm(preset);
  const formId = preset ? `open-case-${preset.requesterKind}-${preset.listingId ?? preset.bookingId ?? preset.requesterId}` : "open-case-form";
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus /> Open a case
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{preset ? `Open a case for ${preset.requesterName ?? (preset.requesterKind === "HOST" ? "the host" : "the renter")}` : "Open a case"}</DialogTitle>
          <DialogDescription>
            {preset
              ? `${aboutLabel ? `${aboutLabel}. ` : ""}They see the case and your first message in the app.`
              : "For a renter or host who called or emailed. They see the case and your first message in the app."}
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            {!preset && (
              <>
            <Controller
              name="requesterKind"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="open-kind">Account</FieldLabel>
                  <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="open-kind" aria-invalid={fieldState.invalid}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(["RENTER", "HOST"] as const).map((kind) => (
                        <SelectItem key={kind} value={kind}>
                          {KIND[kind]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="requesterId"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="open-requester">Account id</FieldLabel>
                  <Input id="open-requester" placeholder="00000000-0000-0000-0000-000000000000" aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
              </>
            )}
            <Controller
              name="topic"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="open-topic">Topic</FieldLabel>
                  <Select name={field.name} value={field.value ?? ""} onValueChange={field.onChange}>
                    <SelectTrigger id="open-topic" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Pick a topic" />
                    </SelectTrigger>
                    <SelectContent>
                      {topicsFor(view.kind).map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {TOPIC[topic]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="subject"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="open-subject">Subject</FieldLabel>
                  <Input id="open-subject" maxLength={120} aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {!preset && (
            <Controller
              name="bookingId"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="open-booking">Booking id (optional)</FieldLabel>
                  <Input id="open-booking" aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>Must be a trip of this account.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            )}
            <Controller
              name="message"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="open-message">First message to them</FieldLabel>
                  <Textarea id="open-message" rows={4} aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {view.errorMessage && (
              <Alert variant="error">
                <AlertDescription>{view.errorMessage}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="submit" form={formId} disabled={view.saving}>
            {view.saving && <Spinner />} Open case
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
