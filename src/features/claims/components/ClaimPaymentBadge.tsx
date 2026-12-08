import { Badge } from "@/components/ui/badge";
import { CLAIM_PAYMENT, type ClaimPayment } from "../models/Claim";

/** Whether the renter has paid what they owe (claims v2): nothing while nothing is owed. */
export function ClaimPaymentBadge({ payment }: { payment: ClaimPayment | null }) {
  if (!payment) {
    return null;
  }
  const shown = CLAIM_PAYMENT[payment.status] ?? { label: payment.status, variant: "neutral-soft" as const };
  return <Badge variant={shown.variant}>{shown.label}</Badge>;
}
