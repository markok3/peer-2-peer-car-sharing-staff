"use client";

import type { ReactNode } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCancelTripForm } from "../hooks/useTripActionForm";
import { SUPPORT_CANCEL_REASON, SUPPORT_CANCEL_REASONS } from "../models/Trip";

type CancelTripDialogProps = { bookingId: string; caseId: string | null; carName: string; trigger: ReactNode };

/** Our team cancels a confirmed trip: the renter gets everything back, the dates open again, both are emailed. */
export function CancelTripDialog({ bookingId, caseId, carName, trigger }: CancelTripDialogProps) {
  const view = useCancelTripForm({ bookingId, caseId });
  const formId = `cancel-trip-${bookingId}`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Cancel the trip in the {carName}?</DialogTitle>
          <DialogDescription>
            The renter gets everything back, delivery included, and the car&apos;s dates open again. The renter and
            the host are emailed the reason and your message, and the trip&apos;s chat shows it.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="reason"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-reason`}>Reason</FieldLabel>
                  <Select name={field.name} value={field.value ?? ""} onValueChange={field.onChange}>
                    <SelectTrigger id={`${formId}-reason`} aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Pick a reason" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORT_CANCEL_REASONS.map((reason) => (
                        <SelectItem key={reason} value={reason}>
                          {SUPPORT_CANCEL_REASON[reason]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="message"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-message`}>Message to both (optional)</FieldLabel>
                  <Textarea id={`${formId}-message`} rows={4} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>Renter and host both read it, so leave out what only one should know.</FieldDescription>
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
          <Button type="submit" form={formId} variant="destructive" disabled={view.saving}>
            {view.saving && <Spinner />} Cancel trip
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
