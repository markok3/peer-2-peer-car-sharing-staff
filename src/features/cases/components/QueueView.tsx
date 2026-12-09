"use client";

import Link from "next/link";
import { Inbox, RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueue } from "../hooks/useQueue";
import { QUEUES, type CaseQueue } from "../models/CaseQueue";
import { CaseTable } from "./CaseTable";
import { OpenCaseDialog } from "./OpenCaseDialog";
import { StatsStrip } from "./StatsStrip";

/** The console's home: the numbers, the queues as tabs (most urgent first) and "Open a case". */
export function QueueView({ queue }: { queue: CaseQueue }) {
  const view = useQueue(queue);
  const current = QUEUES.find((option) => option.value === queue);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2">Support cases</h1>
          <p className="text-body-sm text-muted-foreground">{current?.description}</p>
        </div>
        <OpenCaseDialog />
      </div>

      <StatsStrip stats={view.stats} />

      <Tabs value={queue}>
        <TabsList className="flex-wrap group-data-[orientation=horizontal]/tabs:h-auto *:h-8">
          {QUEUES.map((option) => (
            <TabsTrigger key={option.value} value={option.value} asChild>
              <Link href={`/?queue=${option.value}`}>{option.label}</Link>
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
            <EmptyTitle>The queue didn&apos;t load</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : view.loading ? (
        <QueueSkeleton />
      ) : view.cases.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Inbox />
            </EmptyMedia>
            <EmptyTitle>Nothing here</EmptyTitle>
            <EmptyDescription>No cases in this queue right now.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <CaseTable cases={view.cases} showDue={queue !== "SOLVED" && queue !== "CLOSED"} />
      )}
    </div>
  );
}

export function QueueSkeleton() {
  return (
    <div className="flex flex-col gap-2 rounded-xl border p-4" role="status" aria-label="Loading cases">
      {[0, 1, 2, 3, 4].map((row) => (
        <div key={row} className="flex items-center gap-4 py-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
