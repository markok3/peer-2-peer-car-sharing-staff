"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AGENT_STATUSES, PRIORITY, STATUS, type CasePriority, type CaseStatus } from "../models/caseEnums";
import { canReachRequester, type Agent, type StaffCase } from "../models/StaffCase";

type CaseControlsProps = {
  supportCase: StaffCase;
  agents: Agent[];
  saving: boolean;
  onAssign: (agentId: string | null) => void;
  onPriority: (priority: CasePriority) => void;
  onStatus: (status: CaseStatus) => void;
};

const NOBODY = "nobody";

/** Status, priority and assignee of a case: each change is saved at once and written to the thread's history. */
export function CaseControls({ supportCase, agents, saving, onAssign, onPriority, onStatus }: CaseControlsProps) {
  const closed = supportCase.status === "CLOSED";
  // Pending means waiting for the requester: not when nobody can answer (internal case, closed account).
  const statuses = canReachRequester(supportCase) ? AGENT_STATUSES : AGENT_STATUSES.filter((s) => s !== "PENDING");
  return (
    <Card>
      <CardHeader>
        <CardTitle>Case</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="case-status">Status</FieldLabel>
          <Select value={supportCase.status} onValueChange={(value) => onStatus(value as CaseStatus)} disabled={saving || closed}>
            <SelectTrigger id="case-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {supportCase.status === "NEW" && <SelectItem value="NEW">{STATUS.NEW.label}</SelectItem>}
              {closed && <SelectItem value="CLOSED">{STATUS.CLOSED.label}</SelectItem>}
              {statuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {STATUS[status].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-caption text-muted-foreground">{STATUS[supportCase.status].hint}</span>
        </Field>
        <Field>
          <FieldLabel htmlFor="case-priority">Priority</FieldLabel>
          <Select value={supportCase.priority} onValueChange={(value) => onPriority(value as CasePriority)} disabled={saving || closed}>
            <SelectTrigger id="case-priority">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(PRIORITY) as CasePriority[]).map((priority) => (
                <SelectItem key={priority} value={priority}>
                  {PRIORITY[priority].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="case-assignee">Assignee</FieldLabel>
          <Select
            value={supportCase.assigneeId ?? NOBODY}
            onValueChange={(value) => onAssign(value === NOBODY ? null : value)}
            disabled={saving || closed}
          >
            <SelectTrigger id="case-assignee">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NOBODY}>Nobody</SelectItem>
              {supportCase.assigneeId && !agents.some((agent) => agent.id === supportCase.assigneeId) && (
                <SelectItem value={supportCase.assigneeId}>{supportCase.assigneeName}</SelectItem>
              )}
              {agents.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>
                  {agent.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </CardContent>
    </Card>
  );
}
