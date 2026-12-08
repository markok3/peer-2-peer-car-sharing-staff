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
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useGoodwillForm } from "../hooks/useTripActionForm";
import { formatAmount, type TripPayment } from "../models/Trip";

type GoodwillDialogProps = {
  bookingId: string;
  caseId: string | null;
  payment: TripPayment;
  isSupervisor: boolean;
  trigger: ReactNode;
};

/**
 * Pays part of a charged trip back as goodwill (a trip that went wrong but wasn't cancelled). The platform bears it,
 * the host keeps their earning. Agents may give up to a limit per trip; above it a supervisor must.
 */
export function GoodwillDialog({ bookingId, caseId, payment, isSupervisor, trigger }: GoodwillDialogProps) {
  const max = payment.refundable.amount;
  const view = useGoodwillForm({ bookingId, caseId, paymentId: payment.id, max });
  const formId = `goodwill-${payment.id}`;
  const agentLeft = payment.agentGoodwillLeft.amount;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Goodwill refund</DialogTitle>
          <DialogDescription>
            Paid back to the renter&apos;s card at once. We bear it: the host keeps their earning. Up to{" "}
            {formatAmount(payment.refundable)} can still go back.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="amount"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-amount`}>Amount</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={`${formId}-amount`}
                      inputMode="decimal"
                      placeholder="25.00"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>{payment.refundable.currency}</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    {isSupervisor
                      ? `As a supervisor you may give up to ${formatAmount(payment.refundable)}.`
                      : agentLeft > 0
                        ? `You may give up to ${formatAmount(payment.agentGoodwillLeft)} on this trip; more needs a supervisor.`
                        : "The agents' limit for this trip is used up: a supervisor must give more."}
                  </FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="note"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-note`}>Why</FieldLabel>
                  <Textarea id={`${formId}-note`} rows={3} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>Kept with the refund for staff and the audit log. Not sent to the renter.</FieldDescription>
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
            {view.saving && <Spinner />} Refund
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
