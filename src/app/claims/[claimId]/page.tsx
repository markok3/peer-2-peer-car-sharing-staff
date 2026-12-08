import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimDetail } from "@/features/claims";

export const metadata: Metadata = { title: "Damage claim" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A damage claim; `?case=` when staff came from a case (actions are recorded for it). */
export default async function ClaimPage({ params, searchParams }: PageProps<"/claims/[claimId]">) {
  const [{ claimId }, query] = await Promise.all([params, searchParams]);
  if (!UUID.test(claimId)) {
    notFound();
  }
  const caseParam = typeof query.case === "string" && UUID.test(query.case) ? query.case : null;
  return <ClaimDetail claimId={claimId} caseId={caseParam} />;
}
