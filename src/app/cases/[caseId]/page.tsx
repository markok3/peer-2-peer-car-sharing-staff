import type { Metadata } from "next";
import { CaseDetail } from "@/features/cases";

export const metadata: Metadata = { title: "Case" };

/** One case: thread, notes, reply, controls and the requester. */
export default async function CasePage({ params }: PageProps<"/cases/[caseId]">) {
  const { caseId } = await params;
  return <CaseDetail caseId={caseId} />;
}
