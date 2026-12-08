import { Badge } from "@/components/ui/badge";
import { CLAIM_PAYMENT, type ClaimPayment } from "../models/Claim";

/** Whether the renter has paid what they owe (claims v2), and whether it is overdue (v3): nothing while nothing is owed. */
export function ClaimPaymentBadge({ payment }: { payment: ClaimPayment | null }) {
  if (!payment) {
    return null;
  }
  const shown = CLAIM_PAYMENT[payment.status] ?? { label: payment.status, variant: "neutral-soft" as const };
  if (payment.status !== "PAID" && payment.overdue) {
    // Claims v3: overdue (the renter can't book), and maybe already paid to the host by our protection fund.
    return (
      <span className="flex flex-wrap gap-1">
        <Badge variant="destructive-soft">Overdue</Badge>
        {payment.coveredAt && <Badge variant="info-soft">Host paid by protection fund</Badge>}
      </span>
    );
  }
  return <Badge variant={shown.variant}>{shown.label}</Badge>;
}
