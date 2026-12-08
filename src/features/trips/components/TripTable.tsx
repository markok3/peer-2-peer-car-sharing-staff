import Link from "next/link";
import { Car } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAmount, tripDates, type Trip } from "../models/Trip";
import { TripStatusBadge } from "./TripStatusBadge";

/** Trips as rows, latest pick-up first; the whole row opens the trip. */
export function TripTable({ trips }: { trips: Trip[] }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Car</TableHead>
            <TableHead className="hidden md:table-cell">Dates</TableHead>
            <TableHead className="hidden lg:table-cell">Renter</TableHead>
            <TableHead className="w-32">Status</TableHead>
            <TableHead className="hidden w-28 lg:table-cell">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trips.map((trip) => (
            <TableRow key={trip.id} className="relative">
              <TableCell className="font-medium">
                <span className="flex items-center gap-3">
                  {trip.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized thumbnails
                    <img src={trip.thumbnailUrl} alt="" className="size-10 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                      <Car className="size-4 text-muted-foreground" />
                    </span>
                  )}
                  <span className="flex min-w-0 flex-col">
                    <Link href={`/trips/${trip.id}`} className="truncate after:absolute after:inset-0">
                      {trip.carName ?? "Car"}
                    </Link>
                    <span className="text-caption text-muted-foreground md:hidden">{tripDates(trip)}</span>
                  </span>
                </span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">{tripDates(trip)}</TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">{trip.renterFirstName ?? "Renter"}</TableCell>
              <TableCell>
                <TripStatusBadge status={trip.status} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {formatAmount(trip.totalPriceAmount, trip.totalPriceCurrency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
