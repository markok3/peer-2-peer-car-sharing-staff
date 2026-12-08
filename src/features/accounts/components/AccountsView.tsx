"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, RotateCw, Search, TriangleAlert, UsersRound } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAccountSearch } from "../hooks/useAccountSearch";
import { ACCOUNT_STATUS, KIND_PATH, displayName, type AccountKind, type AccountStatus } from "../models/Account";
import { AccountStatusBadge } from "./AccountStatusBadge";

const STATUSES = Object.keys(ACCOUNT_STATUS) as AccountStatus[];

/** Find a renter or host by name, email or id, and open their account. */
export function AccountsView() {
  const view = useAccountSearch();
  const kind = view.query.kind;
  const result = view.result;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Accounts</h1>
        <p className="text-body-sm text-muted-foreground">
          Renters and hosts are separate accounts: one person who does both has two.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <Tabs value={kind} onValueChange={(value) => view.setKind(value as AccountKind)}>
          <TabsList>
            <TabsTrigger value="RENTER">Renters</TabsTrigger>
            <TabsTrigger value="HOST">Hosts</TabsTrigger>
          </TabsList>
        </Tabs>
        <form noValidate onSubmit={view.onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Controller
            name="q"
            control={view.form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="sm:max-w-md">
                <FieldLabel htmlFor="account-q">Name, email or id</FieldLabel>
                <Input id="account-q" type="search" placeholder="ana@example.com" aria-invalid={fieldState.invalid} {...field} />
              </Field>
            )}
          />
          <Controller
            name="status"
            control={view.form.control}
            render={({ field }) => (
              <Field className="sm:w-48">
                <FieldLabel htmlFor="account-status">Status</FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="account-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Any status</SelectItem>
                    {STATUSES.filter((status) => kind === "HOST" || status !== "ONBOARDING").map((status) => (
                      <SelectItem key={status} value={status}>
                        {ACCOUNT_STATUS[status].label}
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
      </div>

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
        <div className="flex flex-col gap-2" role="status" aria-label="Loading accounts">
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersRound />
            </EmptyMedia>
            <EmptyTitle>No {kind === "HOST" ? "hosts" : "renters"} found</EmptyTitle>
            <EmptyDescription>Try part of the name or the email, or paste the account id.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="w-36">Status</TableHead>
                  {kind === "RENTER" && <TableHead className="hidden w-28 lg:table-cell">License</TableHead>}
                  <TableHead className="hidden w-32 lg:table-cell">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.items.map((account) => (
                  <TableRow key={account.id} className="relative">
                    <TableCell className="font-medium">
                      <Link href={`/accounts/${KIND_PATH[kind]}/${account.id}`} className="after:absolute after:inset-0">
                        {displayName(account)}
                      </Link>
                    </TableCell>
                    <TableCell className="hidden truncate text-muted-foreground md:table-cell">{account.email}</TableCell>
                    <TableCell>
                      <AccountStatusBadge status={account.status} />
                    </TableCell>
                    {kind === "RENTER" && (
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {account.licenseVerified ? "Verified" : "Not verified"}
                      </TableCell>
                    )}
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
                        new Date(account.createdAt),
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between gap-2 text-body-sm text-muted-foreground">
            <span>
              {result.totalItems} {result.totalItems === 1 ? "account" : "accounts"}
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
