"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, RotateCw, ScrollText, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuditLog } from "../hooks/useAuditLog";
import { ACTION_KIND, describeAction, type AuditFilter, type StaffAction } from "../models/StaffAction";

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(
    new Date(iso),
  );

/** Where the action's target lives in the console, when it has a page there. */
function targetHref(action: StaffAction): string | null {
  if (!action.targetId) return null;
  if (action.targetKind === "renters" || action.targetKind === "hosts") return `/accounts/${action.targetKind}/${action.targetId}`;
  if (action.targetKind === "support.cases") return `/cases/${action.targetId}`;
  return null;
}

/** Staff actions as rows, newest first, with paging. `compact` drops the target column (an account's own history). */
export function AuditTable({ filter, compact = false }: { filter: AuditFilter; compact?: boolean }) {
  const view = useAuditLog(filter);
  const result = view.result;

  if (view.failed) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TriangleAlert />
          </EmptyMedia>
          <EmptyTitle>{view.forbidden ? "Supervisors only" : "The log didn't load"}</EmptyTitle>
          <EmptyDescription>
            {view.forbidden ? "Only supervisors can read the staff audit log." : view.errorMessage}
          </EmptyDescription>
        </EmptyHeader>
        {!view.forbidden && (
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }
  if (!result) {
    return (
      <div className="flex flex-col gap-2" role="status" aria-label="Loading the audit log">
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-10 rounded-lg" />
        ))}
      </div>
    );
  }
  if (result.items.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ScrollText />
          </EmptyMedia>
          <EmptyTitle>Nothing recorded</EmptyTitle>
          <EmptyDescription>No staff action matches.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-40">When</TableHead>
              <TableHead className="w-40">Who</TableHead>
              <TableHead>What</TableHead>
              {!compact && <TableHead className="hidden lg:table-cell">About</TableHead>}
              <TableHead className="hidden w-28 md:table-cell">Case</TableHead>
              <TableHead className="w-20 text-right">Result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.items.map((action) => {
              const href = targetHref(action);
              return (
                <TableRow key={action.id} className="align-top">
                  <TableCell className="text-caption whitespace-nowrap text-muted-foreground">{when(action.occurredAt)}</TableCell>
                  <TableCell className="truncate">{action.staffName ?? action.staffId.slice(0, 8)}</TableCell>
                  <TableCell className="max-w-md">
                    <div className="flex flex-col gap-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <Badge variant={ACTION_KIND[action.kind].variant}>{ACTION_KIND[action.kind].label}</Badge>
                        {describeAction(action)}
                      </span>
                      {action.details && (
                        <Collapsible>
                          <CollapsibleTrigger asChild>
                            <Button variant="link" size="sm" className="h-auto p-0 text-caption">
                              Details
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <pre className="mt-1 max-h-48 overflow-auto rounded-md bg-muted p-2 text-caption whitespace-pre-wrap wrap-anywhere">
                              {action.details}
                            </pre>
                          </CollapsibleContent>
                        </Collapsible>
                      )}
                    </div>
                  </TableCell>
                  {!compact && (
                    <TableCell className="hidden max-w-48 truncate text-caption lg:table-cell">
                      {href ? (
                        <Link href={href} className="text-primary hover:underline">
                          {action.targetKind} · {action.targetId?.slice(0, 8)}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">
                          {[action.targetKind, action.targetId?.slice(0, 8)].filter(Boolean).join(" · ") || "None"}
                        </span>
                      )}
                    </TableCell>
                  )}
                  <TableCell className="hidden text-caption md:table-cell">
                    {action.caseId ? (
                      <Link href={`/cases/${action.caseId}`} className="text-primary hover:underline">
                        {action.caseId.slice(0, 8)}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">None</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={action.succeeded ? "success-soft" : "destructive-soft"}>{action.status}</Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between gap-2 text-body-sm text-muted-foreground">
        <span>
          {result.totalItems} {result.totalItems === 1 ? "action" : "actions"}
        </span>
        {result.totalPages > 1 && (
          <span className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Newer"
              disabled={view.loading || result.page === 0}
              onClick={() => view.goToPage(result.page - 1)}
            >
              <ChevronLeft />
            </Button>
            Page {result.page + 1} of {result.totalPages}
            <Button
              variant="outline"
              size="icon"
              aria-label="Older"
              disabled={view.loading || result.page + 1 >= result.totalPages}
              onClick={() => view.goToPage(result.page + 1)}
            >
              <ChevronRight />
            </Button>
          </span>
        )}
      </div>
    </div>
  );
}
