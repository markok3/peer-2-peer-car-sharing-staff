import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountDetail, kindOfPath } from "@/features/accounts";
import { getCurrentStaff } from "@/features/auth/server";

export const metadata: Metadata = { title: "Account" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A renter's or host's account; `?case=` when staff came from a case (actions are recorded for it). */
export default async function AccountPage({ params, searchParams }: PageProps<"/accounts/[kind]/[accountId]">) {
  const [{ kind: kindPath, accountId }, query] = await Promise.all([params, searchParams]);
  const kind = kindOfPath(kindPath);
  if (!kind || !UUID.test(accountId)) {
    notFound();
  }
  const caseParam = typeof query.case === "string" && UUID.test(query.case) ? query.case : null;
  const staff = await getCurrentStaff();
  return (
    <AccountDetail kind={kind} accountId={accountId} caseId={caseParam} isSupervisor={staff?.isSupervisor ?? false} />
  );
}
