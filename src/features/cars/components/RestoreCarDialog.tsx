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
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useRestoreCarForm } from "../hooks/useCarActionForm";

type RestoreCarDialogProps = { listingId: string; caseId: string | null; carName: string; trigger: ReactNode };

/** Put a removed car back; it isn't live until the host resumes or publishes it. */
export function RestoreCarDialog({ listingId, caseId, carName, trigger }: RestoreCarDialogProps) {
  const view = useRestoreCarForm({ listingId, caseId });
  const formId = `restore-car-${listingId}`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Restore the {carName}?</DialogTitle>
          <DialogDescription>
            It goes back to where it was before (a live car comes back paused). Renters see it again once the host
            resumes or publishes it.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="note"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-note`}>Note to the host (optional)</FieldLabel>
                  <Textarea id={`${formId}-note`} rows={4} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>Added to the email that tells them the car is back.</FieldDescription>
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
            {view.saving && <Spinner />} Restore car
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
