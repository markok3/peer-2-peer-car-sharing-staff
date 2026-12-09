"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, Clock, RotateCw, Star, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useStaffCase } from "../hooks/useStaffCase";
import { TOPIC, accountRole } from "../models/caseEnums";
import { entryThreadItems } from "../models/entryThread";
import { canReachRequester, type CaseTrip } from "../models/StaffCase";
import { formatDay, formatDue, formatEntryDay, formatWhen } from "../models/time";
import { PriorityBadge, StatusBadge } from "./CaseBadges";
import { CaseControls } from "./CaseControls";
import { EntryComposer } from "./EntryComposer";
import { EntryItem } from "./EntryItem";
import { RequesterPanel } from "./RequesterPanel";

/**
 * A case in the console, laid out like a chat: the conversation fills the screen (header with the subject and badges,
 * the thread with internal notes scrolling on its own, new entries within seconds, the reply or note box always at the
 * bottom), and beside it the case's status, priority and assignee, the requester, the trip, claim and car.
 */
export function CaseDetail({ caseId, agentId }: { caseId: string; agentId: string | null }) {
  const view = useStaffCase(caseId);
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const lastSequence = view.entries.at(-1)?.sequence ?? 0;
  const loaded = view.supportCase !== null;
  // Stay at the newest entry while the agent is reading there; leave them where they are when they scrolled up.
  useEffect(() => {
    const viewport = scroller.current?.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]");
    if (!viewport) {
      return;
    }
    const onScroll = () => {
      pinned.current = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 120;
    };
    viewport.addEventListener("scroll", onScroll, { passive: true });
    return () => viewport.removeEventListener("scroll", onScroll);
  }, [loaded]);
  useEffect(() => {
    const viewport = scroller.current?.querySelector<HTMLElement>("[data-slot=scroll-area-viewport]");
    if (viewport && pinned.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }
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
  const items = entryThreadItems(view.entries);
  return (
    <div className="grid gap-4 lg:h-[calc(100dvh-8rem)] lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-6">
      <section
        aria-label="Conversation"
        className="flex h-[80dvh] min-h-[28rem] min-w-0 flex-col overflow-hidden rounded-xl border bg-card lg:h-full"
      >
        <header className="flex shrink-0 items-center gap-3 border-b px-3 py-2.5 sm:px-4">
          <Button asChild variant="ghost" size="icon-sm" aria-label="Back to the queues">
            <Link href="/">
              <ArrowLeft />
            </Link>
          </Button>
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="truncate text-body font-semibold" title={supportCase.subject}>
              {supportCase.subject}
            </h1>
            <p className="truncate text-caption text-muted-foreground">
              {supportCase.requesterName} · {TOPIC[supportCase.topic]} · opened {formatWhen(supportCase.openedAt)}
              {supportCase.origin === "STAFF" ? " by staff" : ""}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
            {supportCase.internal && (
              <Badge variant="neutral-soft">
                <Bot /> System
              </Badge>
            )}
            <PriorityBadge priority={supportCase.priority} />
            <StatusBadge status={supportCase.status} />
          </div>
        </header>

        {(supportCase.topic === "APPEAL" || supportCase.replyDueAt) && (
          <div className="flex shrink-0 flex-col gap-2 border-b bg-muted/30 px-3 py-2 sm:px-4">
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
              <p
                className={cn(
                  "flex items-center gap-1.5 text-caption",
                  supportCase.breached ? "font-medium text-destructive" : "text-muted-foreground",
                )}
              >
                <Clock className="size-3.5" aria-hidden="true" />
                {supportCase.firstRepliedAt ? "Next reply" : "First reply"} due {formatWhen(supportCase.replyDueAt)} (
                {formatDue(supportCase.replyDueAt)})
              </p>
            )}
          </div>
        )}

        <ScrollArea ref={scroller} className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:!block">
          <div
            className="flex min-h-full min-w-0 flex-col px-3 pb-4 sm:px-5"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            <div className="flex justify-center py-3">
              {view.hasMore ? (
                <Button variant="ghost" size="sm" onClick={view.loadOlder} disabled={view.loadingOlder}>
                  {view.loadingOlder && <Spinner />} Earlier entries
                </Button>
              ) : (
                <span className="text-caption text-muted-foreground">The start of the case</span>
              )}
            </div>
            <div className="mt-auto flex flex-col">
              {items.map((item) =>
                item.type === "day" ? (
                  <div key={item.key} className="mt-6 mb-2 flex justify-center">
                    <Badge variant="neutral-soft" className="font-normal">
                      {formatEntryDay(item.day)}
                    </Badge>
                  </div>
                ) : (
                  <EntryItem key={item.key} entry={item.entry} continued={item.continued} showMeta={item.showMeta} />
                ),
              )}
              {!supportCase.internal && supportCase.lastAuthor === "AGENT" && (
                <p className="mt-1 self-end px-1 text-caption text-muted-foreground">
                  {supportCase.requesterRead ? "Seen by the requester" : "Not seen yet"}
                </p>
              )}
            </div>
          </div>
        </ScrollArea>

        {supportCase.status === "CLOSED" ? (
          <p className="shrink-0 border-t bg-muted/40 p-3 text-center text-body-sm text-muted-foreground">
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

      <aside className="flex min-w-0 flex-col gap-4 lg:h-full lg:overflow-y-auto lg:pr-1">
        <CaseControls
          supportCase={supportCase}
          agents={view.agents}
          saving={view.saving}
          onAssign={view.assign}
          onPriority={view.setPriority}
          onStatus={view.setStatus}
        />
        <RequesterPanel
          role={accountRole(supportCase.origin)}
          accountState={supportCase.requesterAccountState}
          kind={supportCase.requesterKind}
          requesterId={supportCase.requesterId}
          name={supportCase.requesterName}
          caseId={supportCase.id}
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
                This case follows the claim: each step of it is added here, and it opens for us when the claim needs a
                decision.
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
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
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
