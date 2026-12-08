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
import { useReinstateForm } from "../hooks/useAccountActionForm";
import type { AccountKind } from "../models/Account";

type ReinstateDialogProps = { kind: AccountKind; accountId: string; caseId: string | null; name: string; trigger: ReactNode };

/** Lift a suspension or termination (an appeal succeeded, or the decision was a mistake). */
export function ReinstateDialog({ kind, accountId, caseId, name, trigger }: ReinstateDialogProps) {
  const view = useReinstateForm({ kind, accountId, caseId });
  const formId = `reinstate-${accountId}`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reinstate {name}?</DialogTitle>
          <DialogDescription>
            The account works again as before: they can book or list, and their cars come back if they were listed.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="note"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-note`}>Note to the account holder (optional)</FieldLabel>
                  <Textarea id={`${formId}-note`} rows={4} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>Included in the email that tells them their account is open again.</FieldDescription>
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
            {view.saving && <Spinner />} Reinstate account
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
