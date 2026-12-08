import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentStaff } from "@/features/auth/server";
import { TripDetail } from "@/features/trips";

export const metadata: Metadata = { title: "Trip" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A trip; `?case=` when staff came from a case (actions are recorded for it). */
export default async function TripPage({ params, searchParams }: PageProps<"/trips/[bookingId]">) {
  const [{ bookingId }, query] = await Promise.all([params, searchParams]);
  if (!UUID.test(bookingId)) {
    notFound();
  }
  const caseParam = typeof query.case === "string" && UUID.test(query.case) ? query.case : null;
  const staff = await getCurrentStaff();
  return <TripDetail bookingId={bookingId} caseId={caseParam} isSupervisor={staff?.isSupervisor ?? false} />;
}
