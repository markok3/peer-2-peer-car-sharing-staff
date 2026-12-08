"use client";

import type { ReactNode } from "react";
import { Controller, useWatch } from "react-hook-form";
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
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useDecideClaimForm } from "../hooks/useClaimActionForm";
import { DECISION_REASONS, formatMoney, type DamageClaim } from "../models/Claim";

type DecideClaimDialogProps = { claim: DamageClaim; caseId: string | null; trigger: ReactNode };

/**
 * Decides a claim under review: how much of the claim the renter owes (all, part or nothing), why, and a note both
 * sides read in the decision email. A decision is final.
 */
export function DecideClaimDialog({ claim, caseId, trigger }: DecideClaimDialogProps) {
  const view = useDecideClaimForm({ claimId: claim.id, caseId, claimed: claim.claimedAmount });
  const formId = `decide-${claim.id}`;
  const amount = useWatch({ control: view.form.control, name: "approvedAmount" });
  const reason = useWatch({ control: view.form.control, name: "reason" });
  const value = Number(amount);
  const outcome =
    amount === "" || Number.isNaN(value)
      ? null
      : value === 0
        ? "Denied: the renter owes nothing."
        : value >= claim.claimedAmount
          ? "Approved in full."
          : `Partly approved: the renter owes ${formatMoney(value, claim.currency)}.`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Decide the claim</DialogTitle>
          <DialogDescription>
            The host claims {formatMoney(claim.claimedAmount, claim.currency)}. The host and the renter are emailed your
            decision with the reason and your note; it can&apos;t be changed afterwards.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="approvedAmount"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-amount`}>The renter owes</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={`${formId}-amount`}
                      inputMode="decimal"
                      placeholder={claim.claimedAmount.toFixed(2)}
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>{claim.currency}</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>{outcome ?? "0 denies the claim; the full amount approves it."}</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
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
                      {DECISION_REASONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {reason && (
                    <FieldDescription>
                      {DECISION_REASONS.find((option) => option.value === reason)?.hint}
                    </FieldDescription>
                  )}
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="note"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-note`}>Note to both sides</FieldLabel>
                  <Textarea id={`${formId}-note`} rows={4} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>What you looked at and why you decided so. The host and the renter read it.</FieldDescription>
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
            {view.saving && <Spinner />} Decide
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
