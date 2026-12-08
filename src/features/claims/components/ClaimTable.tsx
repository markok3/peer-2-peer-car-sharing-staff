import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDay, formatMoney, formatMoment, type ClaimSummary } from "../models/Claim";
import { ClaimPaymentBadge } from "./ClaimPaymentBadge";
import { ClaimStatusBadge } from "./ClaimStatusBadge";

/** Claims as rows; the whole row opens the claim. */
export function ClaimTable({ claims }: { claims: ClaimSummary[] }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Car</TableHead>
            <TableHead className="hidden md:table-cell">Host and renter</TableHead>
            <TableHead className="w-40">Status</TableHead>
            <TableHead className="w-28">Claimed</TableHead>
            <TableHead className="hidden w-36 lg:table-cell">Last activity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {claims.map((claim) => (
            <TableRow key={claim.id} className="relative">
              <TableCell className="font-medium">
                <span className="flex min-w-0 flex-col">
                  <Link href={`/claims/${claim.id}`} className="truncate after:absolute after:inset-0">
                    {claim.carName ?? "Car"}
                  </Link>
                  <span className="text-caption text-muted-foreground">
                    Trip ended {formatDay(claim.tripEndDate)} · {claim.itemCount}{" "}
                    {claim.itemCount === 1 ? "item" : "items"}
                  </span>
                </span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">
                {claim.hostName} → {claim.renterName}
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  <ClaimStatusBadge status={claim.status} />
                  <ClaimPaymentBadge payment={claim.payment} />
                </div>
              </TableCell>
              <TableCell>
                <span className="flex flex-col">
                  {formatMoney(claim.claimedAmount, claim.currency)}
                  {claim.owedAmount !== null && claim.owedAmount !== claim.claimedAmount && (
                    <span className="text-caption text-muted-foreground">
                      owes {formatMoney(claim.owedAmount, claim.currency)}
                    </span>
                  )}
                </span>
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {formatMoment(claim.lastActivityAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
