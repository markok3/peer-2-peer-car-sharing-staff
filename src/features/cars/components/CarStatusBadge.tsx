import { Badge } from "@/components/ui/badge";
import { LISTING_STATUS, type ListingStatus } from "../models/Car";

export function CarStatusBadge({ status }: { status: ListingStatus }) {
  const shown = LISTING_STATUS[status] ?? { label: status, variant: "neutral-soft" as const };
  return <Badge variant={shown.variant}>{shown.label}</Badge>;
}
