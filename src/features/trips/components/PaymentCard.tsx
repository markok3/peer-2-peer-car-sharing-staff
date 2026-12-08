import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PAYMENT_STATUS, REFUND_REASON, formatAmount, formatMoment, type TripPayment } from "../models/Trip";

const REFUND_STATUS: Record<string, { label: string; variant: "success-soft" | "warning-soft" | "destructive-soft" }> = {
  SUCCEEDED: { label: "Paid back", variant: "success-soft" },
  PENDING: { label: "On its way", variant: "warning-soft" },
  FAILED: { label: "Failed", variant: "destructive-soft" },
};

/** What was held and charged on the renter's card, what went back and why, and any dispute by the renter's bank. */
export function PaymentCard({ payment }: { payment: TripPayment | null }) {
  if (!payment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Payment</CardTitle>
        </CardHeader>
        <CardContent className="text-body-sm text-muted-foreground">
          No payment for this trip (booked before payments, or without one locally).
        </CardContent>
      </Card>
    );
  }
  const card = [payment.card.brand, payment.card.last4 && `•••• ${payment.card.last4}`].filter(Boolean).join(" ");
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          Payment <Badge variant="neutral-soft">{PAYMENT_STATUS[payment.status] ?? payment.status}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">Charged</dt>
            <dd className="font-medium">{formatAmount(payment.amount)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Paid back</dt>
            <dd className="font-medium">{formatAmount(payment.refunded)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Can still go back</dt>
            <dd className="font-medium">{formatAmount(payment.refundable)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Goodwill so far</dt>
            <dd className="font-medium">{formatAmount(payment.goodwillRefunded)}</dd>
          </div>
        </dl>
        <p className="text-caption text-muted-foreground">
          {card || "Card"}
          {payment.deliveryFee.amount > 0 && ` · delivery ${formatAmount(payment.deliveryFee)} included`}
          {payment.capturedAt && ` · charged ${formatMoment(payment.capturedAt)}`}
          {payment.voidedAt && ` · hold released ${formatMoment(payment.voidedAt)}`}
          {payment.failureReason && ` · ${payment.failureReason}`}
        </p>
        {payment.refunds.length > 0 && (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Refund</TableHead>
                  <TableHead className="w-28">Amount</TableHead>
                  <TableHead className="w-28">Status</TableHead>
                  <TableHead className="hidden w-36 md:table-cell">When</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payment.refunds.map((refund) => (
                  <TableRow key={refund.id}>
                    <TableCell className="whitespace-normal">
                      <span className="flex flex-col gap-0.5">
                        <span className="font-medium">{REFUND_REASON[refund.reason] ?? refund.reason}</span>
                        {refund.note && <span className="text-caption text-muted-foreground">{refund.note}</span>}
                        {refund.requestedBy && (
                          <span className="text-caption text-muted-foreground">
                            By {refund.requestedByName ?? "a staff member"}
                          </span>
                        )}
                        {refund.failureReason && (
                          <span className="text-caption text-destructive">{refund.failureReason}</span>
                        )}
                      </span>
                    </TableCell>
                    <TableCell>{formatAmount(refund.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={REFUND_STATUS[refund.status]?.variant ?? "warning-soft"}>
                        {REFUND_STATUS[refund.status]?.label ?? refund.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {formatMoment(refund.requestedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        {payment.disputes.map((dispute) => (
          <p key={dispute.id} className="text-body-sm">
            <Badge variant={dispute.status === "OPEN" ? "destructive-soft" : "neutral-soft"}>
              Dispute {dispute.status.toLowerCase()}
            </Badge>{" "}
            {formatAmount(dispute.amount)}, opened {formatMoment(dispute.openedAt)}
            {dispute.reason && ` (${dispute.reason.toLowerCase().replaceAll("_", " ")})`}
          </p>
        ))}
      </CardContent>
    </Card>
  );
}
