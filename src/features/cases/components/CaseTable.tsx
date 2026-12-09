import Link from "next/link";
import { Bot, Building2, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ACCOUNT_STATE, KIND, TOPIC } from "../models/caseEnums";
import type { StaffCaseSummary } from "../models/StaffCase";
import { formatDue, formatWhen } from "../models/time";
import { PriorityBadge, StatusBadge } from "./CaseBadges";

/** Cases as rows: priority, subject and the latest message, the account, status, assignee, reply due, activity. */
export function CaseTable({ cases, showDue = true }: { cases: StaffCaseSummary[]; showDue?: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-24">Priority</TableHead>
            <TableHead>Case</TableHead>
            <TableHead className="hidden md:table-cell">Account</TableHead>
            <TableHead className="w-28">Status</TableHead>
            <TableHead className="hidden xl:table-cell">Assignee</TableHead>
            {showDue && <TableHead className="w-32">Reply due</TableHead>}
            <TableHead className="hidden w-36 xl:table-cell">Activity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cases.map((row) => (
            <TableRow key={row.id} className="relative">
              <TableCell>
                <PriorityBadge priority={row.priority} />
              </TableCell>
              <TableCell className="w-full max-w-0">
                <Link href={`/cases/${row.id}`} className="flex flex-col gap-0.5 after:absolute after:inset-0">
                  <span className="flex items-center gap-1.5 truncate font-medium">
                    {row.internal && <Bot className="size-4 shrink-0 text-muted-foreground" aria-label="Internal" />}
                    <span className="truncate">{row.subject}</span>
                  </span>
                  <span className="truncate text-caption text-muted-foreground">
                    {TOPIC[row.topic]}
                    {row.lastPreview ? ` · ${row.lastAuthor === "AGENT" ? "Us: " : ""}${row.lastPreview}` : ""}
                  </span>
                </Link>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <span className="flex items-center gap-1.5">
                  {row.requesterKind === "HOST" ? (
                    <Building2 className="size-4 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span className="truncate">{row.requesterName}</span>
                  <span className="sr-only">({KIND[row.requesterKind]})</span>
                  {row.requesterAccountState && (
                    <Badge variant="destructive-soft" className="shrink-0">
                      {ACCOUNT_STATE[row.requesterAccountState]}
                    </Badge>
                  )}
                </span>
              </TableCell>
              <TableCell>
                <StatusBadge status={row.status} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground xl:table-cell">
                {row.assigneeName ?? "Nobody"}
              </TableCell>
              {showDue && (
                <TableCell
                  className={cn("tabular-nums", row.breached ? "font-medium text-destructive" : "text-muted-foreground")}
                >
                  {row.replyDueAt ? formatDue(row.replyDueAt) : "No reply owed"}
                </TableCell>
              )}
              <TableCell className="hidden text-muted-foreground xl:table-cell">
                {formatWhen(row.lastActivityAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
