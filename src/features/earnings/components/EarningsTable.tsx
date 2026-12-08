import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EARNING_STATUS, formatAmount, formatDay, type HostEarning } from "../models/HostMoney";

type EarningsTableProps = {
  earnings: HostEarning[];
  /** Adds `?case=` to the links, so what staff do there is recorded for the case. */
  linkTo: (href: string) => string;
  /** Hide the car and dates (on a trip's or a claim's own page). */
  compact?: boolean;
};

/** Earnings: what the renter paid, the fee, refunds and the host's share, with when it is released. */
export function EarningsTable({ earnings, linkTo, compact = false }: EarningsTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{compact ? "For" : "Trip"}</TableHead>
            <TableHead className="w-28">Paid</TableHead>
            <TableHead className="hidden w-28 md:table-cell">Fee</TableHead>
            <TableHead className="hidden w-28 md:table-cell">Refunded</TableHead>
            <TableHead className="w-28">Host gets</TableHead>
            <TableHead className="w-40">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {earnings.map((earning) => {
            const status = EARNING_STATUS[earning.status];
            const claim = earning.kind !== "TRIP";
            return (
              <TableRow key={earning.id}>
                <TableCell className="whitespace-normal">
                  <span className="flex flex-col gap-0.5">
                    {claim && earning.claimId ? (
                      <Link
                        href={linkTo(`/claims/${earning.claimId}`)}
                        className="font-medium text-primary hover:underline"
                      >
                        {earning.kind === "DEPOSIT" ? "Damage claim, from the deposit" : "Damage claim"}
                        {compact ? "" : ` · ${earning.carName}`}
                      </Link>
                    ) : compact ? (
                      <span className="font-medium">Trip</span>
                    ) : (
                      <Link
                        href={linkTo(`/trips/${earning.bookingId}`)}
                        className="font-medium text-primary hover:underline"
                      >
                        {earning.carName}
                      </Link>
                    )}
                    <span className="text-caption text-muted-foreground">
                      {compact ? "" : `${formatDay(earning.tripStart)} – ${formatDay(earning.tripEnd)} · `}
                      charged {formatDay(earning.chargedAt)}
                    </span>
                  </span>
                </TableCell>
                <TableCell className="tabular-nums">{formatAmount(earning.gross)}</TableCell>
                <TableCell className="hidden tabular-nums md:table-cell">
                  {claim ? "No fee" : `${formatAmount(earning.fee)} (${earning.feePercent}%)`}
                </TableCell>
                <TableCell className="hidden tabular-nums md:table-cell">{formatAmount(earning.refunded)}</TableCell>
                <TableCell className="font-medium tabular-nums">{formatAmount(earning.net)}</TableCell>
                <TableCell className="whitespace-normal">
                  <span className="flex flex-col items-start gap-0.5">
                    <span className="flex flex-wrap gap-1">
                      <Badge variant={status.variant}>{status.label}</Badge>
                      {earning.underDispute && <Badge variant="destructive-soft">Disputed</Badge>}
                    </span>
                    {earning.status === "IN_DISPUTE_WINDOW" && earning.releaseOn && (
                      <span className="text-caption text-muted-foreground">from {formatDay(earning.releaseOn)}</span>
                    )}
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
