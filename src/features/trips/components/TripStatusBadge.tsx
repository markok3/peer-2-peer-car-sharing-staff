import { Badge } from "@/components/ui/badge";
import { BOOKING_STATUS, type BookingStatus } from "../models/Trip";

export function TripStatusBadge({ status }: { status: BookingStatus }) {
  const shown = BOOKING_STATUS[status] ?? { label: status, variant: "neutral-soft" as const };
  return <Badge variant={shown.variant}>{shown.label}</Badge>;
}
