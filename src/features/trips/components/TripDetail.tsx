"use client";

import Link from "next/link";
import { ArrowLeft, HandCoins, MessageSquarePlus, RotateCw, TriangleAlert, XCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { OpenCaseDialog, RelatedCases } from "@/features/cases";
import { ClaimList } from "@/features/claims";
import { TripEarnings } from "@/features/earnings";
import { useTrip } from "../hooks/useTrip";
import {
  CANCELLED_BY,
  canCancel,
  cancelReasonLabel,
  formatAmount,
  formatDay,
  formatMoment,
  tripDates,
  wasCharged,
  type Trip,
} from "../models/Trip";
import { CancelTripDialog } from "./CancelTripDialog";
import { GoodwillDialog } from "./GoodwillDialog";
import { InspectionsCompare } from "./InspectionsCompare";
import { DepositCard } from "./DepositCard";
import { MileageCard } from "./MileageCard";
import { PaymentCard } from "./PaymentCard";
import { TripStatusBadge } from "./TripStatusBadge";

type TripDetailProps = {
  bookingId: string;
  /** The case staff came from: their actions here are recorded for it. */
  caseId: string | null;
  isSupervisor: boolean;
};

const withCase = (href: string, caseId: string | null) => (caseId ? `${href}?case=${caseId}` : href);

/**
 * A trip with everything staff need to help with it: who and what, the payment and refunds, both inspections side
 * by side and the cases about it; and what staff may do: cancel it, give a goodwill refund, open a case.
 */
export function TripDetail({ bookingId, caseId, isSupervisor }: TripDetailProps) {
  const view = useTrip(bookingId);
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={caseId ? `/cases/${caseId}` : "/trips"}>
        <ArrowLeft /> {caseId ? "Back to the case" : "Trips"}
      </Link>
    </Button>
  );

  if (view.failed) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>{view.notFound ? "No such trip" : "The trip didn't load"}</EmptyTitle>
            <EmptyDescription>{view.notFound ? "Check the link." : view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          {!view.notFound && (
            <EmptyContent>
              <Button variant="outline" onClick={view.retry}>
                <RotateCw /> Try again
              </Button>
            </EmptyContent>
          )}
        </Empty>
      </div>
    );
  }
  if (view.loading || !view.trip) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading the trip">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  const { trip, payment, deposit, mileage, inspections, answeredAt } = view.trip;
  const carName = trip.carName ?? "car";
  const about = `About the trip in the ${carName}, ${tripDates(trip)}`;
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <TripStatusBadge status={trip.status} />
            <Badge variant="neutral-soft">{trip.bookingMode === "INSTANT" ? "Instant booking" : "Request"}</Badge>
          </div>
          <h1 className="text-h2 wrap-anywhere">{trip.carName ?? "Trip"}</h1>
          <p className="text-body-sm text-muted-foreground">{tripDates(trip)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {wasCharged(payment) && payment && (
            <GoodwillDialog
              bookingId={bookingId}
              caseId={caseId}
              payment={payment}
              isSupervisor={isSupervisor}
              trigger={
                <Button variant="outline">
                  <HandCoins /> Goodwill refund
                </Button>
              }
            />
          )}
          <OpenCaseDialog
            preset={{ requesterKind: "RENTER", requesterId: trip.renterId, requesterName: trip.renterFirstName, bookingId, topic: "TRIP_PROBLEM" }}
            aboutLabel={about}
            trigger={
              <Button variant="outline">
                <MessageSquarePlus /> Case with the renter
              </Button>
            }
          />
          <OpenCaseDialog
            preset={{ requesterKind: "HOST", requesterId: trip.hostId, requesterName: trip.hostFirstName, bookingId, topic: "TRIP_PROBLEM" }}
            aboutLabel={about}
            trigger={
              <Button variant="outline">
                <MessageSquarePlus /> Case with the host
              </Button>
            }
          />
          {canCancel(trip) && (
            <CancelTripDialog
              bookingId={bookingId}
              caseId={caseId}
              carName={carName}
              trigger={
                <Button variant="destructive">
                  <XCircle /> Cancel trip
                </Button>
              }
            />
          )}
        </div>
      </div>

      {caseId && (
        <Alert variant="info">
          <AlertDescription>
            What you do here is recorded in the audit log for{" "}
            <Link href={`/cases/${caseId}`} className="underline">
              the case you came from
            </Link>
            .
          </AlertDescription>
        </Alert>
      )}
      {trip.status === "IN_PROGRESS" && (
        <Alert variant="info">
          <AlertDescription>
            The trip is under way, so it can&apos;t be cancelled. If it went wrong, give a goodwill refund.
          </AlertDescription>
        </Alert>
      )}
      {trip.status === "CANCELLED" && <CancellationAlert trip={trip} />}

      <div className="grid gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Trip</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-body-sm">
              <dt className="text-muted-foreground">Renter</dt>
              <dd className="truncate">
                <Link href={withCase(`/accounts/renters/${trip.renterId}`, caseId)} className="text-primary hover:underline">
                  {trip.renterFirstName ?? "Renter"}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Host</dt>
              <dd className="truncate">
                <Link href={withCase(`/accounts/hosts/${trip.hostId}`, caseId)} className="text-primary hover:underline">
                  {trip.hostFirstName ?? "Host"}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Car</dt>
              <dd className="truncate">
                <Link href={withCase(`/cars/${trip.listingId}`, caseId)} className="text-primary hover:underline">
                  {trip.carName ?? "Car"}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Days</dt>
              <dd>{trip.days}</dd>
              <dt className="text-muted-foreground">Total</dt>
              <dd>{formatAmount(trip.totalPriceAmount, trip.totalPriceCurrency)}</dd>
              <dt className="text-muted-foreground">Hand-over</dt>
              <dd>
                {trip.delivery
                  ? trip.delivery.airportCode
                    ? `At airport ${trip.delivery.airportCode}`
                    : `Delivered to ${trip.delivery.address ?? "the renter"}`
                  : (trip.pickupAddress ?? trip.city ?? "At the car's spot")}
              </dd>
              <dt className="text-muted-foreground">Booked</dt>
              <dd>{formatMoment(trip.placedAt)}</dd>
              {answeredAt && (
                <>
                  <dt className="text-muted-foreground">Answered</dt>
                  <dd>{formatMoment(answeredAt)}</dd>
                </>
              )}
              {trip.earlyReturn && (
                <>
                  <dt className="text-muted-foreground">Early return</dt>
                  <dd>
                    {trip.earlyReturn.status.toLowerCase()}, back on {formatDay(trip.earlyReturn.returnDate)}
                  </dd>
                </>
              )}
              <dt className="text-muted-foreground">Id</dt>
              <dd className="truncate font-mono text-caption">{trip.id}</dd>
            </dl>
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-6">
          <PaymentCard payment={payment} />
          {deposit && <DepositCard deposit={deposit} />}
          {mileage && <MileageCard mileage={mileage} bookingId={bookingId} caseId={caseId} />}
          <section aria-labelledby="trip-earnings" className="flex flex-col gap-3">
            <h2 id="trip-earnings" className="text-h4">
              Host&apos;s earnings
            </h2>
            <TripEarnings bookingId={bookingId} caseId={caseId} emptyText="Nothing earned: the trip wasn't charged." />
          </section>
          <InspectionsCompare inspections={inspections} />
          <section aria-labelledby="trip-cases" className="flex flex-col gap-3">
            <h2 id="trip-cases" className="text-h4">
              Support cases about this trip
            </h2>
            <RelatedCases about={{ bookingId }} />
          </section>
          <section aria-labelledby="trip-claims" className="flex flex-col gap-3">
            <h2 id="trip-claims" className="text-h4">
              Damage claim
            </h2>
            <ClaimList about={{ bookingId }} />
          </section>
        </div>
      </div>
    </div>
  );
}

function CancellationAlert({ trip }: { trip: Trip }) {
  const reason = cancelReasonLabel(trip.cancelReason);
  return (
    <Alert variant="warning">
      <AlertTitle>
        Cancelled by {CANCELLED_BY[trip.cancelledBy ?? ""] ?? "someone"}
        {trip.cancelledAt && `, ${formatMoment(trip.cancelledAt)}`}
      </AlertTitle>
      <AlertDescription>
        {reason && <p>Reason: {reason}</p>}
        {trip.cancelMessage && <p className="whitespace-pre-wrap">{trip.cancelMessage}</p>}
      </AlertDescription>
    </Alert>
  );
}
