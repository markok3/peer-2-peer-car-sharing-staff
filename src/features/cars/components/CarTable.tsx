import Link from "next/link";
import { Car } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDay, formatMoney, type CarSummary } from "../models/Car";
import { CarStatusBadge } from "./CarStatusBadge";

/** Cars as rows; the whole row opens the car. */
export function CarTable({ cars }: { cars: CarSummary[] }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Car</TableHead>
            <TableHead className="hidden md:table-cell">City</TableHead>
            <TableHead className="w-36">Status</TableHead>
            <TableHead className="hidden w-28 lg:table-cell">Per day</TableHead>
            <TableHead className="hidden w-32 lg:table-cell">Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cars.map((car) => (
            <TableRow key={car.id} className="relative">
              <TableCell className="font-medium">
                <span className="flex items-center gap-3">
                  {car.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- media URLs are already sized thumbnails
                    <img src={car.thumbnailUrl} alt="" className="size-10 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                      <Car className="size-4 text-muted-foreground" />
                    </span>
                  )}
                  <Link href={`/cars/${car.id}`} className="truncate after:absolute after:inset-0">
                    {car.carName ?? "Car being set up"}
                  </Link>
                </span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">{car.city ?? "None"}</TableCell>
              <TableCell>
                <CarStatusBadge status={car.status} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">{formatMoney(car.dailyPrice)}</TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDay(car.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
