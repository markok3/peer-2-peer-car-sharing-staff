"use client";

import { FileWarning, RotateCw, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useClaimQueue } from "../hooks/useClaims";
import { CLAIM_QUEUES, type ClaimQueue } from "../models/Claim";
import { ClaimTable } from "./ClaimTable";

const EMPTY: Record<ClaimQueue, string> = {
  IN_REVIEW: "No claim waits for a decision.",
  FILED: "No claim waits for a renter's answer.",
  ACCEPTED: "No claim was accepted by its renter yet.",
  DECIDED: "No claim has been decided yet.",
  WITHDRAWN: "No host has withdrawn a claim.",
  ALL: "No host has filed a damage claim yet.",
};

/**
 * Damage claims hosts filed after trips. Disputed claims, and claims the renter didn't answer in time, wait here for a
 * decision, the oldest first.
 */
export function ClaimsView() {
  const view = useClaimQueue();
  const count = (queue: ClaimQueue) =>
    queue === "IN_REVIEW" ? view.stats?.inReview : queue === "FILED" ? view.stats?.awaitingRenter : undefined;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Damage claims</h1>
        <p className="text-body-sm text-muted-foreground">
          Hosts claim repair costs after a trip; renters accept or dispute. Disputed and unanswered claims need your
          decision. What the renter owes comes from their deposit or is paid by card in their Resolution centre.
        </p>
      </div>

      <Tabs value={view.queue} onValueChange={(value) => view.show(value as ClaimQueue)}>
        <TabsList className="flex-wrap group-data-[orientation=horizontal]/tabs:h-auto *:h-8">
          {CLAIM_QUEUES.map((option) => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
              {Boolean(count(option.value)) && <Badge variant="warning-soft">{count(option.value)}</Badge>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {view.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>The claims didn&apos;t load</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : view.loading || !view.claims ? (
        <div className="flex flex-col gap-2" role="status" aria-label="Loading claims">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : view.claims.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileWarning />
            </EmptyMedia>
            <EmptyTitle>Nothing here</EmptyTitle>
            <EmptyDescription>{EMPTY[view.queue]}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ClaimTable claims={view.claims} />
      )}
    </div>
  );
}
