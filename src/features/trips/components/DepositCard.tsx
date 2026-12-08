import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEPOSIT_STATUS, formatAmount, formatMoment, type TripDeposit } from "../models/Trip";

/**
 * The renter's security deposit (security deposit v1): a hold on their card from the pick-up day until 24 hours after
 * the return, kept for a damage claim filed by then and taken to pay it first. Staff only read it here.
 */
export function DepositCard({ deposit }: { deposit: TripDeposit }) {
  const status = DEPOSIT_STATUS[deposit.status] ?? { label: deposit.status, variant: "neutral-soft" as const };
  const card = [deposit.cardBrand, deposit.cardLast4 && `•••• ${deposit.cardLast4}`].filter(Boolean).join(" ");
  const facts = [
    card,
    deposit.heldAt && `held ${formatMoment(deposit.heldAt)}`,
    deposit.holdExpiresAt && deposit.status === "HELD" && `hold runs out ${formatMoment(deposit.holdExpiresAt)}`,
    deposit.renewalNeeded && "needs renewing",
    deposit.releaseAt &&
      !deposit.closedAt &&
      !deposit.claimId &&
      `released ${formatMoment(deposit.releaseAt)} unless a claim is filed`,
    deposit.closedAt && `settled ${formatMoment(deposit.closedAt)}`,
    deposit.lastFailure,
  ].filter(Boolean);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          Security deposit <Badge variant={status.variant}>{status.label}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-body-sm sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">Deposit</dt>
            <dd className="font-medium">{formatAmount(deposit.amount)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Taken</dt>
            <dd className="font-medium">{formatAmount(deposit.captured)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Paid the claim</dt>
            <dd className="font-medium">{formatAmount(deposit.applied)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Back to the renter</dt>
            <dd className="font-medium">
              {formatAmount(deposit.refunded)}
              {deposit.refundStatus === "PENDING" && " (on its way)"}
              {deposit.refundStatus === "FAILED" && " (failed)"}
            </dd>
          </div>
        </dl>
        {facts.length > 0 && <p className="text-caption text-muted-foreground">{facts.join(" · ")}</p>}
        {deposit.claimId && (
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href={`/claims/${deposit.claimId}`}>Open the damage claim it&apos;s kept for</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
