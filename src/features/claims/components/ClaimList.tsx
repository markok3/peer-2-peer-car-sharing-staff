"use client";

import { FileWarning } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useClaimsAbout } from "../hooks/useClaims";
import type { ClaimsAbout } from "../models/Claim";
import { ClaimTable } from "./ClaimTable";

const NONE: Record<string, string> = {
  listingId: "No host has filed a damage claim about this car.",
  bookingId: "The host filed no damage claim about this trip.",
  hostId: "This host has filed no damage claims.",
  renterId: "No host has filed a damage claim about this renter's trips.",
};

/** The damage claims about a car, a trip, a host or a renter, newest first: the claim history on their pages. */
export function ClaimList({ about }: { about: ClaimsAbout }) {
  const view = useClaimsAbout(about);
  if (view.loading) {
    return <Skeleton className="h-24 rounded-xl" />;
  }
  if (view.claims.length === 0) {
    return (
      <Empty className="gap-3 border md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileWarning />
          </EmptyMedia>
          <EmptyTitle>No claims</EmptyTitle>
          <EmptyDescription>
            {view.failed ? "The claims couldn't be loaded." : NONE[Object.keys(about)[0]]}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return <ClaimTable claims={view.claims} />;
}
