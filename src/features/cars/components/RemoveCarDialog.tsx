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
import { useRemoveCarForm } from "../hooks/useCarActionForm";
import { REMOVAL_REASON, REMOVAL_REASONS } from "../models/Car";

type RemoveCarDialogProps = { listingId: string; caseId: string | null; carName: string; trigger: ReactNode };

/** Take a car off the platform: reason and statement of reasons, emailed to the host with how to ask again (EU DSA). */
export function RemoveCarDialog({ listingId, caseId, carName, trigger }: RemoveCarDialogProps) {
  const view = useRemoveCarForm({ listingId, caseId });
  const formId = `remove-car-${listingId}`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Remove the {carName}?</DialogTitle>
          <DialogDescription>
            Renters can no longer find or book it and the host can&apos;t list it again until we restore it. Its
            upcoming confirmed trips are cancelled by us with a full refund, and both sides are emailed. A car that is
            out on a trip can&apos;t be removed until the renter returns it.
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
                      {REMOVAL_REASONS.map((reason) => (
                        <SelectItem key={reason} value={reason}>
                          {REMOVAL_REASON[reason]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="statement"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-statement`}>Statement to the host</FieldLabel>
                  <Textarea id={`${formId}-statement`} rows={6} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>
                    Sent to the host by email: what is wrong and which rule it breaks. They can open a support case
                    about the car, and someone else will look at it again.
                  </FieldDescription>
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
            {view.saving && <Spinner />} Remove car
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
