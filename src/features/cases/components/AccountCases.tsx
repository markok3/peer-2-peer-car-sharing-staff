"use client";

import { Inbox } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useRequesterPanel } from "../hooks/useRequesterPanel";
import type { RequesterKind } from "../models/caseEnums";
import { CaseTable } from "./CaseTable";

/** Every case of a renter or host, newest first: for the account page. */
export function AccountCases({ kind, accountId }: { kind: RequesterKind; accountId: string }) {
  const view = useRequesterPanel(kind, accountId);
  if (view.loading && view.cases.length === 0) {
    return <Skeleton className="h-24 rounded-xl" />;
  }
  if (view.cases.length === 0) {
    return (
      <Empty className="gap-3 border md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>No cases</EmptyTitle>
          <EmptyDescription>{view.failed ? "The cases couldn't be loaded." : "They never wrote to support."}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <CaseTable cases={view.cases} showDue={false} />;
}
