"use client";

import { CalendarDays } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useTripList } from "../hooks/useTrip";
import type { TripFilter } from "../store/tripsThunks";
import { TripTable } from "./TripTable";

/** A car's, a renter's or a host's latest 20 trips, for their pages. */
export function TripList({ filter, emptyText }: { filter: TripFilter; emptyText: string }) {
  const view = useTripList(filter);
  if (view.loading) {
    return <Skeleton className="h-24 rounded-xl" />;
  }
  if (view.trips.length === 0) {
    return (
      <Empty className="gap-3 border md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarDays />
          </EmptyMedia>
          <EmptyTitle>No trips</EmptyTitle>
          <EmptyDescription>{view.failed ? "The trips couldn't be loaded." : emptyText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <TripTable trips={view.trips} />
      {view.total > view.trips.length && (
        <p className="text-caption text-muted-foreground">
          The latest {view.trips.length} of {view.total} trips.
        </p>
      )}
    </div>
  );
}
