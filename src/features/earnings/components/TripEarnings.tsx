"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTripEarnings } from "../hooks/useEarnings";
import { EarningsTable } from "./EarningsTable";

type TripEarningsProps = {
  bookingId: string;
  /** Only this damage claim's earning (on a claim's page); otherwise the trip's and its claim's. */
  claimId?: string;
  caseId: string | null;
  emptyText: string;
};

/** What the host earns from a trip (and from its damage claim, once the renter paid), read-only. */
export function TripEarnings({ bookingId, claimId, caseId, emptyText }: TripEarningsProps) {
  const view = useTripEarnings(bookingId);
  if (view.loading) {
    return <Skeleton className="h-20 rounded-xl" />;
  }
  const earnings = claimId ? view.earnings.filter((earning) => earning.claimId === claimId) : view.earnings;
  if (earnings.length === 0) {
    return (
      <p className="text-body-sm text-muted-foreground">
        {view.failed ? "The host's earnings couldn't be loaded." : emptyText}
      </p>
    );
  }
  return <EarningsTable earnings={earnings} linkTo={(href) => (caseId ? `${href}?case=${caseId}` : href)} compact />;
}
