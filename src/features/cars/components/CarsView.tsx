"use client";

import { Car, ChevronLeft, ChevronRight, RotateCw, Search, TriangleAlert } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCarSearch } from "../hooks/useCarSearch";
import { LISTING_STATUS, LISTING_STATUSES } from "../models/Car";
import { CarTable } from "./CarTable";

/** Find any car on the platform by make, model, city or id, and open it. */
export function CarsView() {
  const view = useCarSearch();
  const result = view.result;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Cars</h1>
        <p className="text-body-sm text-muted-foreground">
          Every listing in any state, also ones still being set up and ones we removed.
        </p>
      </div>

      <form noValidate onSubmit={view.onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Controller
          name="q"
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="sm:max-w-md">
              <FieldLabel htmlFor="car-q">Make, model, city or id</FieldLabel>
              <Input id="car-q" type="search" placeholder="Golf Skopje" aria-invalid={fieldState.invalid} {...field} />
            </Field>
          )}
        />
        <Controller
          name="status"
          control={view.form.control}
          render={({ field }) => (
            <Field className="sm:w-48">
              <FieldLabel htmlFor="car-status">Status</FieldLabel>
              <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="car-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Any status</SelectItem>
                  {LISTING_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {LISTING_STATUS[status].label}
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
        <div className="flex flex-col gap-2" role="status" aria-label="Loading cars">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Car />
            </EmptyMedia>
            <EmptyTitle>No cars found</EmptyTitle>
            <EmptyDescription>Try the make, the model or the city, or paste the listing id.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <CarTable cars={result.items} />
          <div className="flex items-center justify-between gap-2 text-body-sm text-muted-foreground">
            <span>
              {result.totalItems} {result.totalItems === 1 ? "car" : "cars"}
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
