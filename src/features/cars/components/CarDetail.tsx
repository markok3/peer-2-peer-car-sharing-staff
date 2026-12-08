"use client";

import Link from "next/link";
import { ArrowLeft, MessageSquarePlus, RotateCw, Trash2, TriangleAlert, Undo2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { AuditTable } from "@/features/audit";
import { OpenCaseDialog, RelatedCases } from "@/features/cases";
import { ClaimList } from "@/features/claims";
import { TripList } from "@/features/trips";
import { useCar } from "../hooks/useCar";
import { REMOVAL_REASON, canRemove, canRestore, formatDay, formatMoney, type CarRemoval } from "../models/Car";
import { CarStatusBadge } from "./CarStatusBadge";
import { DamageHistory } from "./DamageHistory";
import { RemoveCarDialog } from "./RemoveCarDialog";
import { RestoreCarDialog } from "./RestoreCarDialog";

type CarDetailProps = {
  listingId: string;
  /** The case staff came from: their actions here are recorded for it. */
  caseId: string | null;
  isSupervisor: boolean;
};

/**
 * A car (listing) as staff see it: details, status and why we removed it, its trips, the cases about it and its
 * whole damage history; staff may remove or restore it and open a case with its host.
 */
export function CarDetail({ listingId, caseId, isSupervisor }: CarDetailProps) {
  const view = useCar(listingId);
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={caseId ? `/cases/${caseId}` : "/cars"}>
        <ArrowLeft /> {caseId ? "Back to the case" : "Cars"}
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
            <EmptyTitle>{view.notFound ? "No such car" : "The car didn't load"}</EmptyTitle>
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
  if (view.loading || !view.car) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading the car">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  const car = view.car;
  const target = { listingId, caseId, carName: car.carName };
  const hostHref = `/accounts/hosts/${car.hostId}${caseId ? `?case=${caseId}` : ""}`;
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <CarStatusBadge status={car.status} />
            {car.bookingMode && (
              <Badge variant="neutral-soft">{car.bookingMode === "INSTANT" ? "Instant booking" : "Requests"}</Badge>
            )}
          </div>
          <h1 className="text-h2 wrap-anywhere">{car.carName}</h1>
          {car.city && <p className="text-body-sm text-muted-foreground">{car.city}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <OpenCaseDialog
            preset={{ requesterKind: "HOST", requesterId: car.hostId, listingId, topic: "LISTING" }}
            aboutLabel={`About the ${car.carName}`}
            trigger={
              <Button variant="outline">
                <MessageSquarePlus /> Case with the host
              </Button>
            }
          />
          {canRestore(car.status) && (
            <RestoreCarDialog
              {...target}
              trigger={
                <Button>
                  <Undo2 /> Restore
                </Button>
              }
            />
          )}
          {canRemove(car.status) && (
            <RemoveCarDialog
              {...target}
              trigger={
                <Button variant="destructive">
                  <Trash2 /> Remove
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
      {car.removal && <RemovalAlert removal={car.removal} />}

      <div className="grid gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Car</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {car.photoUrls[0] && (
                // eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized
                <img src={car.photoUrls[0]} alt="" className="aspect-[4/3] w-full rounded-lg object-cover" />
              )}
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-body-sm">
                <dt className="text-muted-foreground">Host</dt>
                <dd className="truncate">
                  <Link href={hostHref} className="text-primary hover:underline">
                    Open the host
                  </Link>
                </dd>
                <dt className="text-muted-foreground">Per day</dt>
                <dd>{formatMoney(car.dailyPrice)}</dd>
                <dt className="text-muted-foreground">Plate</dt>
                <dd>{car.plate ?? "None"}</dd>
                <dt className="text-muted-foreground">VIN</dt>
                <dd className="truncate font-mono text-caption">{car.vin ?? "None"}</dd>
                <dt className="text-muted-foreground">Pick-up</dt>
                <dd>{car.address ?? "Not set"}</dd>
                <dt className="text-muted-foreground">Photos</dt>
                <dd>{car.photoUrls.length}</dd>
                <dt className="text-muted-foreground">Id</dt>
                <dd className="truncate font-mono text-caption">{car.id}</dd>
              </dl>
              {car.description && (
                <p className="line-clamp-6 text-body-sm whitespace-pre-wrap text-muted-foreground">{car.description}</p>
              )}
            </CardContent>
          </Card>
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="car-trips" className="flex flex-col gap-3">
            <h2 id="car-trips" className="text-h4">
              Trips
            </h2>
            <TripList filter={{ listingId }} emptyText="Nobody has booked this car yet." />
          </section>
          <section aria-labelledby="car-cases" className="flex flex-col gap-3">
            <h2 id="car-cases" className="text-h4">
              Support cases about this car
            </h2>
            <RelatedCases about={{ listingId }} />
          </section>
          <section aria-labelledby="car-damage" className="flex flex-col gap-3">
            <h2 id="car-damage" className="text-h4">
              Damage history
            </h2>
            <DamageHistory damage={view.damage} />
          </section>
          <section aria-labelledby="car-claims" className="flex flex-col gap-3">
            <h2 id="car-claims" className="text-h4">
              Damage claims
            </h2>
            <ClaimList about={{ listingId }} />
          </section>
        </div>
      </div>

      {isSupervisor && (
        <section aria-labelledby="car-history" className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="car-history" className="text-h4">
              Staff history
            </h2>
            <p className="text-body-sm text-muted-foreground">What staff did with this car, from the audit log.</p>
          </div>
          {/* Remounted when the status changes, so a new action shows at once. */}
          <AuditTable key={car.status} filter={{ targetId: listingId }} compact />
        </section>
      )}
    </div>
  );
}

function RemovalAlert({ removal }: { removal: CarRemoval }) {
  return (
    <Alert variant="error">
      <AlertTitle>
        Removed by {removal.removedByName ?? "a staff member"} on {formatDay(removal.removedAt)}:{" "}
        {REMOVAL_REASON[removal.reason] ?? removal.reason}
      </AlertTitle>
      <AlertDescription>
        <p className="whitespace-pre-wrap">{removal.statement}</p>
        <p>The host can ask us to look again by opening a support case about the car.</p>
      </AlertDescription>
    </Alert>
  );
}
