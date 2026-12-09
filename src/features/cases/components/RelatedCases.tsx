"use client";

import { Inbox } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useRelatedCases } from "../hooks/useRelatedCases";
import type { CasesAbout } from "../models/CasesAbout";
import { CaseTable } from "./CaseTable";

/** Every case about a car, a trip or a claim, newest first: for the car's, the trip's and the claim's page. */
export function RelatedCases({ about }: { about: CasesAbout }) {
  const view = useRelatedCases(about);
  if (view.loading) {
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
          <EmptyDescription>
            {view.failed
              ? "The cases couldn't be loaded."
              : "listingId" in about
                ? "Nobody has written to us about this car."
                : "bookingId" in about
                  ? "Nobody has written to us about this trip."
                  : "No case follows this claim yet. It opens when the claim's next step happens."}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <CaseTable cases={view.cases} showDue={false} />;
}
