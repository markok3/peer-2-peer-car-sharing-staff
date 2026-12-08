import { Badge } from "@/components/ui/badge";
import { CLAIM_STATUS, type ClaimStatus } from "../models/Claim";

export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  const shown = CLAIM_STATUS[status] ?? { label: status, variant: "neutral-soft" as const };
  return <Badge variant={shown.variant}>{shown.label}</Badge>;
}
