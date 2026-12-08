"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, RotateCw, Star, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useStaffCase } from "../hooks/useStaffCase";
import { TOPIC, accountRole } from "../models/caseEnums";
import { canReachRequester, type CaseTrip } from "../models/StaffCase";
import { formatDay, formatDue, formatWhen } from "../models/time";
import { PriorityBadge, StatusBadge } from "./CaseBadges";
import { CaseControls } from "./CaseControls";
import { EntryComposer } from "./EntryComposer";
import { EntryItem } from "./EntryItem";
import { RequesterPanel } from "./RequesterPanel";

/**
 * A case in the console: the whole thread with internal notes (new entries within seconds), the reply or note box,
 * and beside it the case's status, priority and assignee, the reply clock, the trip and the requester.
 */
export function CaseDetail({ caseId, agentId }: { caseId: string; agentId: string | null }) {
  const view = useStaffCase(caseId);
  const bottom = useRef<HTMLDivElement>(null);
  const lastSequence = view.entries.at(-1)?.sequence ?? 0;
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [lastSequence]);

  const back = (
    <Button asChild variant="ghost" size="sm" className="w-fit">
      <Link href="/">
        <ArrowLeft /> Queues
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
            <EmptyTitle>{view.notFound ? "No such case" : "The case didn't load"}</EmptyTitle>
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
  if (!view.supportCase) {
    return <CaseDetailSkeleton />;
  }

  const supportCase = view.supportCase;
  return (
    <div className="flex flex-col gap-6">
      {back}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={supportCase.priority} />
          <StatusBadge status={supportCase.status} />
          {supportCase.internal && (
            <span className="flex items-center gap-1 text-caption text-muted-foreground">
              <Bot className="size-4" aria-hidden="true" /> Opened by the system
            </span>
          )}
        </div>
        <h1 className="text-h2 wrap-anywhere">{supportCase.subject}</h1>
        <p className="text-body-sm text-muted-foreground">
          {TOPIC[supportCase.topic]} · opened {formatWhen(supportCase.openedAt)}
          {supportCase.origin === "STAFF" ? " by staff" : ""}
        </p>
      </div>

      {supportCase.topic === "APPEAL" && (
        <Alert variant={supportCase.restrictedBy && supportCase.restrictedBy === agentId ? "warning" : "info"}>
          <AlertDescription>
            {supportCase.restrictedBy && supportCase.restrictedBy === agentId
              ? "You took the decision this appeal is about, so another agent must handle it. You can still add notes."
              : "An appeal of a suspension or termination. Look at the decision afresh, and reinstate the account from its page if the appeal succeeds."}
          </AlertDescription>
        </Alert>
      )}

      {supportCase.replyDueAt && (
        <Alert variant={supportCase.breached ? "error" : "info"}>
          <AlertDescription>
            {supportCase.firstRepliedAt ? "Next reply" : "First reply"} due {formatWhen(supportCase.replyDueAt)} (
            {formatDue(supportCase.replyDueAt)}).
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Thread" className="flex min-w-0 flex-col overflow-hidden rounded-xl border">
          <div className="flex flex-col gap-3 p-4">
            {view.hasMore && (
              <Button variant="ghost" size="sm" className="self-center" onClick={view.loadOlder} disabled={view.loadingOlder}>
                {view.loadingOlder && <Spinner />} Earlier entries
              </Button>
            )}
            {view.entries.map((entry) => (
              <EntryItem key={entry.id} entry={entry} />
            ))}
            {!supportCase.internal && supportCase.lastAuthor === "AGENT" && (
              <p className="self-end text-caption text-muted-foreground">
                {supportCase.requesterRead ? "Read by the requester" : "Not read yet"}
              </p>
            )}
            <div ref={bottom} />
          </div>
          {supportCase.status === "CLOSED" ? (
            <p className="border-t bg-muted/40 p-3 text-center text-body-sm text-muted-foreground">
              Closed for good. If they write again, it becomes a new case.
            </p>
          ) : (
            <EntryComposer
              caseId={supportCase.id}
              notesOnlyBecause={
                supportCase.internal
                  ? "Internal case: notes only, the account holder doesn't see it"
                  : canReachRequester(supportCase)
                    ? null
                    : "The account is closed: notes only, nobody would read a reply"
              }
              requesterName={supportCase.requesterName.split(" ")[0] ?? "them"}
            />
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <CaseControls
            supportCase={supportCase}
            agents={view.agents}
            saving={view.saving}
            onAssign={view.assign}
            onPriority={view.setPriority}
            onStatus={view.setStatus}
          />
          {(supportCase.trip || supportCase.tripAsOpened) && (
            <TripCard now={supportCase.trip} asOpened={supportCase.tripAsOpened} caseId={supportCase.id} />
          )}
          {supportCase.claimId && (
            <Card>
              <CardHeader>
                <CardTitle>Damage claim</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-body-sm">
                <span className="text-muted-foreground">
                  This case follows the claim: each step of it is added here, and it opens for us when the claim needs
                  a decision.
                </span>
                <Link
                  href={`/claims/${supportCase.claimId}?case=${supportCase.id}`}
                  className="w-fit text-primary hover:underline"
                >
                  Open the claim
                </Link>
              </CardContent>
            </Card>
          )}
          {supportCase.listing && (
            <Card>
              <CardHeader>
                <CardTitle>Car</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-body-sm">
                <span className="font-medium">{supportCase.listing.carName ?? "Car"}</span>
                <Link
                  href={`/cars/${supportCase.listing.listingId}?case=${supportCase.id}`}
                  className="w-fit text-primary hover:underline"
                >
                  Open the car
                </Link>
              </CardContent>
            </Card>
          )}
          <RequesterPanel
            role={accountRole(supportCase.origin)}
            accountState={supportCase.requesterAccountState}
            kind={supportCase.requesterKind}
            requesterId={supportCase.requesterId}
            name={supportCase.requesterName}
            caseId={supportCase.id}
          />
          {supportCase.satisfaction && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="size-4" aria-hidden="true" /> Rated {supportCase.satisfaction.rating} / 5
                </CardTitle>
              </CardHeader>
              {supportCase.satisfaction.comment && (
                <CardContent className="text-body-sm whitespace-pre-wrap">{supportCase.satisfaction.comment}</CardContent>
              )}
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

/** The trip as Booking sees it now (and as it was when the case was opened, when that differs). */
function TripCard({ now, asOpened, caseId }: { now: CaseTrip | null; asOpened: CaseTrip | null; caseId: string }) {
  const trip = now ?? asOpened;
  if (!trip) {
    return null;
  }
  const changed = now && asOpened && (now.status !== asOpened.status || now.endDate !== asOpened.endDate);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Trip</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-1 text-body-sm">
        <span className="font-medium">{trip.carName ?? "Car"}</span>
        <span className="text-muted-foreground">
          {formatDay(trip.startDate)} to {formatDay(trip.endDate)}
        </span>
        <span className={cn(!now && "text-muted-foreground")}>
          {now ? `Now ${now.status.toLowerCase().replace("_", " ")}` : "Booking didn't answer; as opened"}
        </span>
        {changed && (
          <span className="text-caption text-muted-foreground">
            When opened: {asOpened.status.toLowerCase().replace("_", " ")}, until {formatDay(asOpened.endDate)}
          </span>
        )}
        <span className="truncate font-mono text-caption text-muted-foreground">{trip.bookingId}</span>
        <Link href={`/trips/${trip.bookingId}?case=${caseId}`} className="w-fit text-primary hover:underline">
          Open the trip
        </Link>
      </CardContent>
    </Card>
  );
}

export function CaseDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading the case">
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-8 w-2/3" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-4 rounded-xl border p-4">
          <Skeleton className="h-16 w-2/3 rounded-2xl" />
          <Skeleton className="ml-auto h-20 w-2/3 rounded-2xl" />
          <Skeleton className="h-28 w-full" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-56 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
