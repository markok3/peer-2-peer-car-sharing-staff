"use client";

import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useDecideMileageForm } from "../hooks/useTripActionForm";
import { formatAmount, formatMoment, type StaffMileageCharge } from "../models/Trip";

type Variant = "neutral-soft" | "info-soft" | "warning-soft" | "success-soft" | "destructive-soft";

const STATUS: Record<StaffMileageCharge["charge"]["status"], { label: string; variant: Variant }> = {
  DUE: { label: "To pay", variant: "warning-soft" },
  PAYING: { label: "Paying", variant: "info-soft" },
  ACTION_REQUIRED: { label: "Waiting for the bank", variant: "warning-soft" },
  PROCESSING: { label: "Processing", variant: "info-soft" },
  PAID: { label: "Paid", variant: "success-soft" },
  WAIVED: { label: "Cancelled", variant: "neutral-soft" },
};

const DISPUTE: Record<string, string> = {
  OPEN: "Disputed: waiting for us",
  UPHELD: "Dispute decided: charge stands",
  REDUCED: "Dispute decided: reduced",
  CANCELLED: "Dispute decided: cancelled",
};

const km = (value: number) => `${value.toLocaleString("en-GB")} km`;

/**
 * A trip's extra kilometres (extra mileage v1): the odometer readings from check-in and check-out, the charge and how
 * it was paid. While the renter disputes it, staff compare the dashboard photos (below) and decide what the renter
 * owes: 0 to the whole charge; anything paid above that goes back to their card.
 */
export function MileageCard({
  mileage,
  bookingId,
  caseId,
}: {
  mileage: StaffMileageCharge;
  bookingId: string;
  caseId: string | null;
}) {
  const { charge } = mileage;
  const status = STATUS[charge.status] ?? { label: charge.status, variant: "neutral-soft" as const };
  const card = [charge.cardBrand, charge.cardLast4 && `•••• ${charge.cardLast4}`].filter(Boolean).join(" ");
  const facts = [
    charge.paidAt && `paid ${formatMoment(charge.paidAt)}${charge.automatic ? " automatically" : ""}${card ? ` with ${card}` : ""}`,
    !charge.paidAt && mileage.autoChargeAllowed && "the renter agreed to an automatic charge",
    mileage.attempts > 0 && `${mileage.attempts} attempt${mileage.attempts === 1 ? "" : "s"}`,
    charge.lastFailure && charge.status === "DUE" && `last failure: ${charge.lastFailure}`,
    charge.disputable && `disputable until ${formatMoment(charge.disputeUntil)}`,
  ].filter(Boolean);
  const dispute = charge.dispute;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          Extra kilometres <Badge variant={status.variant}>{status.label}</Badge>
          {dispute && (
            <Badge variant={dispute.status === "OPEN" ? "warning-soft" : "neutral-soft"}>{DISPUTE[dispute.status]}</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">Odometer at pick-up</dt>
            <dd className="font-medium tabular-nums">{km(charge.pickUpOdometerKm)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Odometer at return</dt>
            <dd className="font-medium tabular-nums">{km(charge.returnOdometerKm)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Driven / included</dt>
            <dd className="font-medium tabular-nums">
              {km(charge.drivenKm)} / {km(charge.includedKm)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">
              {km(charge.extraKm)} × {formatAmount(charge.feePerKm)}
            </dt>
            <dd className="font-medium tabular-nums">{formatAmount(charge.amount)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Owed</dt>
            <dd className="font-medium tabular-nums">{formatAmount(charge.owed)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Paid</dt>
            <dd className="font-medium tabular-nums">{formatAmount(charge.paid)}</dd>
          </div>
          {charge.refund && (
            <div>
              <dt className="text-muted-foreground">Back to the renter</dt>
              <dd className="font-medium tabular-nums">
                {formatAmount(charge.refund.amount)}
                {charge.refund.status === "PENDING" && " (on its way)"}
                {charge.refund.status === "FAILED" && " (failed)"}
              </dd>
            </div>
          )}
        </dl>
        {facts.length > 0 && <p className="text-caption text-muted-foreground">{facts.join(" · ")}</p>}
        {dispute && (
          <div className="flex flex-col gap-1 rounded-lg border p-3 text-body-sm">
            <p className="text-caption text-muted-foreground">Renter, {formatMoment(dispute.disputedAt)}</p>
            <p>&ldquo;{dispute.reason}&rdquo;</p>
            {dispute.note && (
              <>
                <p className="mt-2 text-caption text-muted-foreground">
                  Our decision{dispute.decidedAt ? `, ${formatMoment(dispute.decidedAt)}` : ""}
                </p>
                <p>{dispute.note}</p>
              </>
            )}
          </div>
        )}
        {mileage.refundFailure && (
          <Alert variant="error">
            <AlertDescription>The refund failed: {mileage.refundFailure}</AlertDescription>
          </Alert>
        )}
        {dispute?.status === "OPEN" && (
          <DecideMileageDialog bookingId={bookingId} caseId={caseId} mileage={mileage} />
        )}
      </CardContent>
    </Card>
  );
}

function DecideMileageDialog({
  bookingId,
  caseId,
  mileage,
}: {
  bookingId: string;
  caseId: string | null;
  mileage: StaffMileageCharge;
}) {
  const { charge } = mileage;
  const view = useDecideMileageForm({ bookingId, caseId, max: charge.amount.amount });
  const formId = `decide-mileage-${bookingId}`;
  const busy = charge.status === "PAYING" || charge.status === "PROCESSING" || charge.status === "ACTION_REQUIRED";
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-fit" disabled={busy}>
          Decide the dispute
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Decide the extra kilometres</DialogTitle>
          <DialogDescription>
            Compare the dashboard photos of check-in and check-out below the trip. Set what the renter owes:{" "}
            {formatAmount(charge.amount)} keeps the charge, 0 cancels it.
            {charge.paid.amount > 0 && ` They paid ${formatAmount(charge.paid)}; anything above what they owe goes back to their card at once.`}
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="owedAmount"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-owed`}>The renter owes</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={`${formId}-owed`}
                      inputMode="decimal"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>{charge.amount.currency}</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    {km(1)} costs {formatAmount(charge.feePerKm)}: for a corrected reading, owed = extra km ×{" "}
                    {formatAmount(charge.feePerKm)}.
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
                  <FieldLabel htmlFor={`${formId}-note`}>Note to the renter and the host</FieldLabel>
                  <Textarea id={`${formId}-note`} rows={4} aria-invalid={fieldState.invalid} {...field} />
                  <FieldDescription>Both read it in their email and on the trip page.</FieldDescription>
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
