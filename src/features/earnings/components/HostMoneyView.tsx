"use client";

import Link from "next/link";
import { Wallet } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useHostMoney } from "../hooks/useEarnings";
import {
  PAYOUT_ACCOUNT_STATUS,
  PAYOUT_STATUS,
  formatAmount,
  formatDay,
  formatMoment,
  type HostMoney,
} from "../models/HostMoney";
import { EarningsTable } from "./EarningsTable";

type HostMoneyViewProps = { hostId: string; caseId: string | null };

const withCase = (caseId: string | null) => (href: string) => (caseId ? `${href}?case=${caseId}` : href);

/**
 * A host's money, read-only: the balance, the payout account, the latest earnings (trips and damage claims) and
 * payouts. Changing any of it is not a staff action (refunds and goodwill are given on the trip page).
 */
export function HostMoneyView({ hostId, caseId }: HostMoneyViewProps) {
  const view = useHostMoney(hostId);
  if (view.loading) {
    return <Skeleton className="h-40 rounded-xl" />;
  }
  if (!view.money) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Wallet />
          </EmptyMedia>
          <EmptyTitle>Earnings unavailable</EmptyTitle>
          <EmptyDescription>
            The host&apos;s earnings couldn&apos;t be loaded. Reload the page to try again.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  const money = view.money;
  const linkTo = withCase(caseId);
  return (
    <div className="flex flex-col gap-4">
      {money.balance.frozen && (
        <Alert variant="destructive">
          <AlertTitle>Payouts are stopped</AlertTitle>
          <AlertDescription>{money.balance.frozenReason ?? "The host's payouts are frozen."}</AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <BalanceCard money={money} />
        <PayoutAccountCard money={money} />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-body-lg font-semibold">Earnings</h3>
        {money.earnings.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nothing earned yet.</p>
        ) : (
          <EarningsTable earnings={money.earnings} linkTo={linkTo} />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-body-lg font-semibold">Payouts</h3>
        {money.payouts.length === 0 ? (
          <p className="text-body-sm text-muted-foreground">Nothing sent yet.</p>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>For</TableHead>
                  <TableHead className="w-28">Amount</TableHead>
                  <TableHead className="w-40">Status</TableHead>
                  <TableHead className="hidden w-36 md:table-cell">When</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {money.payouts.map((payout) => {
                  const status = PAYOUT_STATUS[payout.status];
                  return (
                    <TableRow key={payout.id}>
                      <TableCell className="whitespace-normal">
                        <span className="flex flex-col gap-0.5">
                          <Link
                            href={linkTo(`/trips/${payout.bookingId}`)}
                            className="font-medium text-primary hover:underline"
                          >
                            {payout.carName}
                          </Link>
                          <span className="text-caption text-muted-foreground">
                            {formatDay(payout.tripStart)} – {formatDay(payout.tripEnd)}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="tabular-nums">{formatAmount(payout.amount)}</TableCell>
                      <TableCell className="whitespace-normal">
                        <span className="flex flex-col items-start gap-0.5">
                          <Badge variant={status.variant}>{status.label}</Badge>
                          {payout.attempts > 1 && (
                            <span className="text-caption text-muted-foreground">{payout.attempts} attempts</span>
                          )}
                          {payout.failureReason && (
                            <span className="text-caption text-destructive">{payout.failureReason}</span>
                          )}
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {formatMoment(payout.sentAt ?? payout.failedAt ?? payout.requestedAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

function BalanceCard({ money }: { money: HostMoney }) {
  const { balance } = money;
  const rows = [
    { label: "Pending", value: balance.pending, hint: "Released 3 days after the trip" },
    { label: "Available", value: balance.available, hint: "Goes out with the next payout" },
    { label: "Paid out", value: balance.paidOut, hint: "Sent, ever" },
    { label: "Under dispute", value: balance.underDispute, hint: "Held while a renter's bank decides" },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Balance</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-body-sm sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="text-h4 tabular-nums">{formatAmount(row.value)}</dd>
              <dd className="text-caption text-muted-foreground">{row.hint}</dd>
            </div>
          ))}
        </dl>
        {balance.owed.amount > 0 && (
          <p className="text-body-sm text-destructive">
            The host owes {formatAmount(balance.owed)} after a refund of money already sent; it comes off their next
            payouts.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function PayoutAccountCard({ money }: { money: HostMoney }) {
  const account = money.payoutAccount;
  const status = PAYOUT_ACCOUNT_STATUS[account.status];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          Payout account <Badge variant={status.variant}>{status.label}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 text-body-sm">
        <p>{status.hint}</p>
        {account.requirementsDue > 0 && (
          <p className="text-muted-foreground">
            {account.requirementsDue === 1 ? "One detail" : `${account.requirementsDue} details`} still due at the
            provider.
          </p>
        )}
        {account.readySince && <p className="text-muted-foreground">Ready since {formatDay(account.readySince)}.</p>}
        <p className="text-caption text-muted-foreground">
          Bank and identity details stay with the provider ({account.provider}).
        </p>
      </CardContent>
    </Card>
  );
}
