"use client";

import { Car } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useHostCars } from "../hooks/useCar";
import { CarTable } from "./CarTable";

/** A host's cars, for their account page. */
export function HostCars({ hostId }: { hostId: string }) {
  const view = useHostCars(hostId);
  if (view.loading) {
    return <Skeleton className="h-24 rounded-xl" />;
  }
  if (view.cars.length === 0) {
    return (
      <Empty className="gap-3 border md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Car />
          </EmptyMedia>
          <EmptyTitle>No cars</EmptyTitle>
          <EmptyDescription>{view.failed ? "The cars couldn't be loaded." : "They haven't started a listing."}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <CarTable cars={view.cars} />;
}
