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
import { useRestrictForm } from "../hooks/useAccountActionForm";
import { RESTRICTION_REASON, restrictionReasonsFor, type AccountKind } from "../models/Account";

type RestrictDialogProps = {
  kind: AccountKind;
  accountId: string;
  caseId: string | null;
  name: string;
  action: "suspension" | "termination";
  trigger: ReactNode;
};

const COPY = {
  suspension: {
    title: "Suspend",
    effect:
      "They can't book or list cars until someone reinstates the account, but they can still sign in and write to support. Open trips aren't cancelled.",
    submit: "Suspend account",
  },
  termination: {
    title: "Terminate",
    effect:
      "The account is shut for good unless an appeal succeeds: no bookings, no listings, and support only for the appeal. Their open requests and confirmed trips are cancelled and refunded in full, and both sides are emailed. A trip under way goes on.",
    submit: "Terminate account",
  },
} as const;

/** Suspend or terminate an account: reason and statement of reasons, emailed with how to appeal (EU DSA). */
export function RestrictDialog({ kind, accountId, caseId, name, action, trigger }: RestrictDialogProps) {
  const view = useRestrictForm({ kind, accountId, caseId }, action);
  const copy = COPY[action];
  const formId = `restrict-${action}-${accountId}`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {copy.title} {name}?
          </DialogTitle>
          <DialogDescription>{copy.effect}</DialogDescription>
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
                      {restrictionReasonsFor(kind).map((reason) => (
                        <SelectItem key={reason} value={reason}>
                          {RESTRICTION_REASON[reason]}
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
                  <FieldLabel htmlFor={`${formId}-statement`}>Statement to the account holder</FieldLabel>
                  <Textarea id={`${formId}-statement`} rows={6} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>
                    Sent to them by email: what happened and which rule it breaks. They can appeal for 6 months, and
                    someone else will look at the appeal.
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
            {view.saving && <Spinner />} {copy.submit}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
