"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRequesterPanel } from "../hooks/useRequesterPanel";
import {
  ACCOUNT_STATE,
  KIND,
  accountStatusLabel,
  type RequesterAccountState,
  type RequesterKind,
} from "../models/caseEnums";
import { formatWhen } from "../models/time";
import { StatusBadge } from "./CaseBadges";

type RequesterPanelProps = {
  /** "Requester" when they opened the case, "About" when staff or the system did. */
  role: string;
  accountState: RequesterAccountState | null;
  kind: RequesterKind;
  requesterId: string;
  name: string;
  caseId: string;
};

/** The account the case concerns, as Renters or Hosts have it now, and its other cases. */
export function RequesterPanel({ role, accountState, kind, requesterId, name, caseId }: RequesterPanelProps) {
  const view = useRequesterPanel(kind, requesterId, caseId);
  const others = view.cases.filter((other) => other.id !== caseId);
  return (
    <Card>
      <CardHeader>
        <span className="text-caption font-medium text-muted-foreground">{role}</span>
        <CardTitle className="flex items-center justify-between gap-2">
          <span className="truncate">{name}</span>
          <Badge variant="neutral-soft">{KIND[kind]}</Badge>
        </CardTitle>
        {accountState && (
          <Badge variant="destructive-soft" className="w-fit">
            {ACCOUNT_STATE[accountState]}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-body-sm">
        {view.loading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : view.account ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="truncate">{view.account.email ?? "None"}</dd>
            <dt className="text-muted-foreground">Account</dt>
            <dd>{accountStatusLabel(view.account.status)}</dd>
            {view.account.licenseVerified !== undefined && (
              <>
                <dt className="text-muted-foreground">License</dt>
                <dd>{view.account.licenseVerified ? "Verified" : "Not verified"}</dd>
              </>
            )}
            {view.account.phoneNumber !== undefined && (
              <>
                <dt className="text-muted-foreground">Phone</dt>
                <dd>{view.account.phoneNumber ?? "None"}</dd>
              </>
            )}
            <dt className="text-muted-foreground">Id</dt>
            <dd className="truncate font-mono text-caption">{requesterId}</dd>
          </dl>
        ) : (
          <p className="text-muted-foreground">The account couldn&apos;t be loaded.</p>
        )}
        {/* Actions on the account (suspend, terminate, reinstate) are taken there, recorded for this case. */}
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link href={`/accounts/${kind === "HOST" ? "hosts" : "renters"}/${requesterId}?case=${caseId}`}>
            <UserRound /> Open account
          </Link>
        </Button>
        <div className="flex flex-col gap-2">
          <span className="text-caption font-medium text-muted-foreground">Other cases ({others.length})</span>
          {others.length === 0 ? (
            <span className="text-caption text-muted-foreground">None</span>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {others.slice(0, 8).map((other) => (
                <li key={other.id} className="flex items-center justify-between gap-2">
                  <Link href={`/cases/${other.id}`} className="truncate text-primary hover:underline">
                    {other.subject}
                  </Link>
                  <span className="flex shrink-0 items-center gap-1.5 text-caption text-muted-foreground">
                    {formatWhen(other.openedAt)} <StatusBadge status={other.status} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
