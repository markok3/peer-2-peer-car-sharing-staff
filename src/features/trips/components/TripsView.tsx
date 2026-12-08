"use client";

import { CalendarDays, ChevronLeft, ChevronRight, RotateCw, Search, TriangleAlert } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useTripSearch } from "../hooks/useTripSearch";
import { BOOKING_STATUS, BOOKING_STATUSES } from "../models/Trip";
import { TripTable } from "./TripTable";

/** Every trip on the platform, latest pick-up first; find one by its booking id or filter by status. */
export function TripsView() {
  const view = useTripSearch();
  const result = view.result;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Trips</h1>
        <p className="text-body-sm text-muted-foreground">
          Every booking, from requests to completed trips. A renter&apos;s, a host&apos;s or a car&apos;s trips are on
          their pages.
        </p>
      </div>

      <form noValidate onSubmit={view.onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Controller
          name="bookingId"
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="sm:max-w-md">
              <FieldLabel htmlFor="trip-booking">Booking id</FieldLabel>
              <Input id="trip-booking" type="search" aria-invalid={fieldState.invalid} {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="status"
          control={view.form.control}
          render={({ field }) => (
            <Field className="sm:w-48">
              <FieldLabel htmlFor="trip-status">Status</FieldLabel>
              <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="trip-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Any status</SelectItem>
                  {BOOKING_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {BOOKING_STATUS[status].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        <Button type="submit" disabled={view.loading}>
          {view.loading ? <Spinner /> : <Search />} Search
        </Button>
      </form>

      {view.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>The search didn&apos;t work</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : !result ? (
        <div className="flex flex-col gap-2" role="status" aria-label="Loading trips">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarDays />
            </EmptyMedia>
            <EmptyTitle>No trips found</EmptyTitle>
            <EmptyDescription>Check the booking id, or pick another status.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <TripTable trips={result.items} />
          <div className="flex items-center justify-between gap-2 text-body-sm text-muted-foreground">
            <span>
              {result.totalItems} {result.totalItems === 1 ? "trip" : "trips"}
            </span>
            {result.totalPages > 1 && (
              <span className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={view.loading || result.page === 0}
                  onClick={() => view.goToPage(result.page - 1)}
                >
                  <ChevronLeft />
                </Button>
                Page {result.page + 1} of {result.totalPages}
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={view.loading || result.page + 1 >= result.totalPages}
                  onClick={() => view.goToPage(result.page + 1)}
                >
                  <ChevronRight />
                </Button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
