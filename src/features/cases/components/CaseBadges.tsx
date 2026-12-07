import { Badge } from "@/components/ui/badge";
import { PRIORITY, STATUS, type CasePriority, type CaseStatus } from "../models/caseEnums";

export function StatusBadge({ status }: { status: CaseStatus }) {
  return (
    <Badge variant={STATUS[status].variant} title={STATUS[status].hint}>
      {STATUS[status].label}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: CasePriority }) {
  return <Badge variant={PRIORITY[priority].variant}>{PRIORITY[priority].label}</Badge>;
}
