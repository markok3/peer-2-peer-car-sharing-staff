import type { Metadata } from "next";
import { getCurrentStaff } from "@/features/auth/server";
import { CaseDetail } from "@/features/cases";

export const metadata: Metadata = { title: "Case" };

/** One case: thread, notes, reply, controls and the requester. */
export default async function CasePage({ params }: PageProps<"/cases/[caseId]">) {
  const { caseId } = await params;
  const staff = await getCurrentStaff();
  return <CaseDetail caseId={caseId} agentId={staff?.agentId ?? null} />;
}
