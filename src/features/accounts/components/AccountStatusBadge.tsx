import { Badge } from "@/components/ui/badge";
import { ACCOUNT_STATUS, type AccountStatus } from "../models/Account";

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  const shown = ACCOUNT_STATUS[status] ?? { label: status, variant: "neutral-soft" as const };
  return <Badge variant={shown.variant}>{shown.label}</Badge>;
}
