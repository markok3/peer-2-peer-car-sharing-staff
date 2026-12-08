"use client";

import Link from "next/link";
import { ArrowLeft, Gavel, MessageSquarePlus, RotateCw, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { OpenCaseDialog, RelatedCases } from "@/features/cases";
import { TripEarnings } from "@/features/earnings";
import { useClaim } from "../hooks/useClaims";
import { decisionReasonLabel, formatDay, formatMoment, formatMoney, type DamageClaim } from "../models/Claim";
import { ClaimItems } from "./ClaimItems";
import { ClaimPaymentBadge } from "./ClaimPaymentBadge";
import { ClaimStatusBadge } from "./ClaimStatusBadge";
import { ClaimTimeline } from "./ClaimTimeline";
import { DecideClaimDialog } from "./DecideClaimDialog";

type ClaimDetailProps = {
  claimId: string;
  /** The case staff came from: their actions here are recorded for it. */
  caseId: string | null;
};

const withCase = (href: string, caseId: string | null) => (caseId ? `${href}?case=${caseId}` : href);

/**
 * A damage claim with what staff need to decide it: what the host claims and their photos, the damage the renter
 * reported at return, the renter's answer and the whole history; and the decision itself.
 */
export function ClaimDetail({ claimId, caseId }: ClaimDetailProps) {
  const view = useClaim(claimId);
  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href={caseId ? `/cases/${caseId}` : "/claims"}>
        <ArrowLeft /> {caseId ? "Back to the case" : "Claims"}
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
            <EmptyTitle>{view.notFound ? "No such claim" : "The claim didn't load"}</EmptyTitle>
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
  if (view.loading || !view.claim) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Loading the claim">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  const claim = view.claim;
  const about = `About the damage claim for the ${claim.carName ?? "car"}, trip ended ${formatDay(claim.tripEndDate)}`;
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <ClaimStatusBadge status={claim.status} />
            <ClaimPaymentBadge payment={claim.payment} />
          </div>
          <h1 className="text-h2 wrap-anywhere">Damage claim: {claim.carName ?? "car"}</h1>
          <p className="text-body-sm text-muted-foreground">
            {formatMoney(claim.claimedAmount, claim.currency)} claimed by {claim.hostName} from {claim.renterName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <OpenCaseDialog
            preset={{ requesterKind: "RENTER", requesterId: claim.renterId, requesterName: claim.renterName, bookingId: claim.bookingId, topic: "DAMAGE" }}
            aboutLabel={about}
            trigger={
              <Button variant="outline">
                <MessageSquarePlus /> Case with the renter
              </Button>
            }
          />
          <OpenCaseDialog
            preset={{ requesterKind: "HOST", requesterId: claim.hostId, requesterName: claim.hostName, bookingId: claim.bookingId, topic: "DAMAGE" }}
            aboutLabel={about}
            trigger={
              <Button variant="outline">
                <MessageSquarePlus /> Case with the host
              </Button>
            }
          />
          {claim.canDecide && (
            <DecideClaimDialog
              claim={claim}
              caseId={caseId}
              trigger={
                <Button>
                  <Gavel /> Decide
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
      <StateAlert claim={claim} />

      <div className="grid gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Claim</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-body-sm">
              <dt className="text-muted-foreground">Host</dt>
              <dd className="truncate">
                <Link href={withCase(`/accounts/hosts/${claim.hostId}`, caseId)} className="text-primary hover:underline">
                  {claim.hostName}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Renter</dt>
              <dd className="truncate">
                <Link href={withCase(`/accounts/renters/${claim.renterId}`, caseId)} className="text-primary hover:underline">
                  {claim.renterName}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Car</dt>
              <dd className="truncate">
                <Link href={withCase(`/cars/${claim.listingId}`, caseId)} className="text-primary hover:underline">
                  {claim.carName ?? "Car"}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Trip</dt>
              <dd className="truncate">
                <Link href={withCase(`/trips/${claim.bookingId}`, caseId)} className="text-primary hover:underline">
                  {formatDay(claim.tripStartDate)} to {formatDay(claim.tripEndDate)}
                </Link>
              </dd>
              <dt className="text-muted-foreground">Filed</dt>
              <dd>{formatMoment(claim.filedAt)}</dd>
              <dt className="text-muted-foreground">Answer due</dt>
              <dd>{formatMoment(claim.answerDueAt)}</dd>
              {claim.inReviewSince && (
                <>
                  <dt className="text-muted-foreground">In review</dt>
                  <dd>since {formatMoment(claim.inReviewSince)}</dd>
                </>
              )}
              {claim.payment && (
                <>
                  <dt className="text-muted-foreground">Payment</dt>
                  <dd>
                    {claim.payment.status === "PAID" && claim.payment.paidAt
                      ? `${formatMoney(claim.payment.amount, claim.payment.currency)} paid ${formatMoment(claim.payment.paidAt)}`
                      : `${formatMoney(claim.payment.amount, claim.payment.currency)} not paid yet`}
                  </dd>
                </>
              )}
              <dt className="text-muted-foreground">Id</dt>
              <dd className="truncate font-mono text-caption">{claim.id}</dd>
            </dl>
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-6">
          {claim.answer && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {claim.answer.answer === "ACCEPTED" ? "The renter accepted" : "The renter disputes it"}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-body-sm">
                <span className="text-caption text-muted-foreground">{formatMoment(claim.answer.answeredAt)}</span>
                {claim.answer.comment && <p className="whitespace-pre-wrap wrap-anywhere">{claim.answer.comment}</p>}
              </CardContent>
            </Card>
          )}
          <ClaimItems claim={claim} />
          <ClaimTimeline claim={claim} caseId={caseId} />
          <section aria-labelledby="claim-case" className="flex flex-col gap-3">
            <h2 id="claim-case" className="text-h4">
              The claim&apos;s support case
            </h2>
            <RelatedCases about={{ claimId: claim.id }} />
          </section>
          {claim.payment?.status === "PAID" && (
            <section aria-labelledby="claim-earning" className="flex flex-col gap-3">
              <h2 id="claim-earning" className="text-h4">
                Host&apos;s earning from this claim
              </h2>
              <TripEarnings
                bookingId={claim.bookingId}
                claimId={claim.id}
                caseId={caseId}
                emptyText="The payment is on its way to the host's earnings."
              />
            </section>
          )}
          <section aria-labelledby="claim-cases" className="flex flex-col gap-3">
            <h2 id="claim-cases" className="text-h4">
              All support cases about this trip
            </h2>
            <RelatedCases about={{ bookingId: claim.bookingId }} />
          </section>
        </div>
      </div>
    </div>
  );
}

/** Where the money stands: the renter pays by card in their Resolution centre, the host is credited once it's paid. */
function settlement(claim: DamageClaim) {
  if (claim.payment?.status === "PAID") {
    return `The renter paid${claim.payment.paidAt ? ` on ${formatMoment(claim.payment.paidAt)}` : ""}; the host's share is in their balance.`;
  }
  return "The renter pays by card in their Resolution centre; the host is credited once it's paid.";
}

function StateAlert({ claim }: { claim: DamageClaim }) {
  if (claim.decision) {
    const owed = formatMoney(claim.decision.approvedAmount, claim.currency);
    return (
      <Alert variant={claim.decision.outcome === "DENIED" ? "warning" : "success"}>
        <AlertTitle>
          {claim.decision.outcome === "DENIED"
            ? "Denied: the renter owes nothing"
            : claim.decision.outcome === "APPROVED"
              ? `Approved in full: the renter owes ${owed}`
              : `Partly approved: the renter owes ${owed}`}
        </AlertTitle>
        <AlertDescription>
          <p>
            {decisionReasonLabel(claim.decision.reason)}, decided by {claim.decision.decidedByName ?? "staff"} on{" "}
            {formatMoment(claim.decision.decidedAt)}.
          </p>
          <p className="whitespace-pre-wrap">{claim.decision.note}</p>
          {claim.decision.outcome !== "DENIED" && <p>{settlement(claim)}</p>}
        </AlertDescription>
      </Alert>
    );
  }
  switch (claim.status) {
    case "FILED":
      return (
        <Alert variant="info">
          <AlertDescription>
            Waiting for the renter to accept or dispute it until {formatMoment(claim.answerDueAt)}. Without an answer it
            comes here for a decision.
          </AlertDescription>
        </Alert>
      );
    case "IN_REVIEW":
      return (
        <Alert variant="warning">
          <AlertTitle>Needs a decision</AlertTitle>
          <AlertDescription>
            {claim.answer ? "The renter disputes the claim." : "The renter didn't answer in time."} Look at the photos,
            the damage reported at return and both inspections on the trip&apos;s page, then decide.
          </AlertDescription>
        </Alert>
      );
    case "ACCEPTED":
      return (
        <Alert variant="success">
          <AlertDescription>
            The renter accepted the claim: they owe {formatMoney(claim.claimedAmount, claim.currency)}. {settlement(claim)}
          </AlertDescription>
        </Alert>
      );
    case "WITHDRAWN":
      return (
        <Alert variant="info">
          <AlertDescription>
            The host withdrew the claim{claim.withdrawnAt && ` on ${formatMoment(claim.withdrawnAt)}`}.
          </AlertDescription>
        </Alert>
      );
    default:
      return null;
  }
}
