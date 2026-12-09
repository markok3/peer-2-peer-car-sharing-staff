"use client";

import Link from "next/link";
import { ArrowLeft, Ban, RotateCw, ShieldOff, TriangleAlert, Undo2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { AuditTable } from "@/features/audit";
import { HostCars } from "@/features/cars";
import { AccountCases } from "@/features/cases";
import { HostMoneyView } from "@/features/earnings";
import { ClaimList } from "@/features/claims";
import { TripList } from "@/features/trips";
import { useAccount } from "../hooks/useAccount";
import {
  RESTRICTION_REASON,
  canReinstate,
  canSuspend,
  canTerminate,
  displayName,
  type AccountKind,
  type AccountRestriction,
} from "../models/Account";
import { AccountStatusBadge } from "./AccountStatusBadge";
import { ReinstateDialog } from "./ReinstateDialog";
import { RestrictDialog } from "./RestrictDialog";

type AccountDetailProps = {
  kind: AccountKind;
  accountId: string;
  /** The case staff came from: their actions here are recorded for it. */
  caseId: string | null;
  isSupervisor: boolean;
};

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

/**
 * A renter's or host's account: who they are, whether and why it is restricted, the actions staff may take
 * (suspend, reinstate; terminate for supervisors), their cases and, for supervisors, what staff did with it.
 */
export function AccountDetail({ kind, accountId, caseId, isSupervisor }: AccountDetailProps) {
  const view = useAccount(kind, accountId, caseId);
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={caseId ? `/cases/${caseId}` : "/accounts"}>
        <ArrowLeft /> {caseId ? "Back to the case" : "Accounts"}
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
            <EmptyTitle>{view.notFound ? "No such account" : "The account didn't load"}</EmptyTitle>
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
  if (view.loading || !view.account) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading the account">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  const account = view.account;
  const name = displayName(account);
  const target = { kind, accountId, caseId };
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral-soft">{kind === "HOST" ? "Host" : "Renter"}</Badge>
            <AccountStatusBadge status={account.status} />
          </div>
          <h1 className="text-h2 wrap-anywhere">{name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {canReinstate(account.status) && (
            <ReinstateDialog
              {...target}
              name={name}
              trigger={
                <Button>
                  <Undo2 /> Reinstate
                </Button>
              }
            />
          )}
          {canSuspend(account.status) && (
            <RestrictDialog
              {...target}
              name={name}
              action="suspension"
              trigger={
                <Button variant="outline">
                  <ShieldOff /> Suspend
                </Button>
              }
            />
          )}
          {isSupervisor && canTerminate(account.status) && (
            <RestrictDialog
              {...target}
              name={name}
              action="termination"
              trigger={
                <Button variant="destructive">
                  <Ban /> Terminate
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
      {account.restriction && <RestrictionAlert restriction={account.restriction} />}
      {account.status === "CLOSED" && (
        <Alert variant="info">
          <AlertDescription>The account holder closed this account. It can&apos;t be changed any more.</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-body-sm">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="truncate">{account.email ?? "None"}</dd>
              {account.licenseVerified !== undefined && (
                <>
                  <dt className="text-muted-foreground">License</dt>
                  <dd>{account.licenseVerified ? "Verified" : "Not verified"}</dd>
                </>
              )}
              {account.phoneNumber !== undefined && (
                <>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{account.phoneNumber ?? "None"}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Id</dt>
              <dd className="truncate font-mono text-caption">{account.id}</dd>
            </dl>
          </CardContent>
        </Card>
        <section aria-labelledby="account-cases" className="flex min-w-0 flex-col gap-3">
          <h2 id="account-cases" className="text-h4">
            Support cases
          </h2>
          <AccountCases kind={kind} accountId={accountId} />
        </section>
      </div>

      {kind === "HOST" && (
        <section aria-labelledby="account-cars" className="flex flex-col gap-3">
          <h2 id="account-cars" className="text-h4">
            Cars
          </h2>
          <HostCars hostId={accountId} />
        </section>
      )}
      {kind === "HOST" && (
        <section aria-labelledby="account-money" className="flex flex-col gap-3">
          <h2 id="account-money" className="text-h4">
            Earnings and payouts
          </h2>
          <HostMoneyView hostId={accountId} caseId={caseId} />
        </section>
      )}
      <section aria-labelledby="account-trips" className="flex flex-col gap-3">
        <h2 id="account-trips" className="text-h4">
          Trips
        </h2>
        <TripList
          filter={kind === "HOST" ? { hostId: accountId } : { renterId: accountId }}
          emptyText={kind === "HOST" ? "Nobody has booked their cars yet." : "They haven't booked a trip."}
        />
      </section>
      <section aria-labelledby="account-claims" className="flex flex-col gap-3">
        <h2 id="account-claims" className="text-h4">
          {kind === "HOST" ? "Damage claims they filed" : "Damage claims about their trips"}
        </h2>
        <ClaimList about={kind === "HOST" ? { hostId: accountId } : { renterId: accountId }} />
      </section>

      {isSupervisor && (
        <section aria-labelledby="account-history" className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="account-history" className="text-h4">
              Staff history
            </h2>
            <p className="text-body-sm text-muted-foreground">What staff did with this account, from the audit log.</p>
          </div>
          {/* Remounted when the status changes, so a new action shows at once. */}
          <AuditTable key={account.status} filter={{ targetId: accountId }} compact />
        </section>
      )}
    </div>
  );
}

/** Why the account is restricted, by whom, and until when the holder may appeal. */
function RestrictionAlert({ restriction }: { restriction: AccountRestriction }) {
  const terminated = restriction.kind === "TERMINATION";
  return (
    <Alert variant={terminated ? "error" : "warning"}>
      <AlertTitle>
        {terminated ? "Terminated" : "Suspended"} for {RESTRICTION_REASON[restriction.reason].toLowerCase()} on{" "}
        {formatDate(restriction.decidedAt)}
        {restriction.decidedByName ? ` by ${restriction.decidedByName}` : ""}
      </AlertTitle>
      <AlertDescription className="flex flex-col gap-2">
        <p className="whitespace-pre-wrap">{restriction.statement}</p>
        <p>
          They can appeal until {formatDate(restriction.appealUntil)}. The appeal comes in as a support case; someone
          other than the person who decided handles it.
        </p>
      </AlertDescription>
    </Alert>
  );
}
