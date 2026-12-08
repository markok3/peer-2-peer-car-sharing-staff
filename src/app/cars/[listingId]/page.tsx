import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCurrentStaff } from "@/features/auth/server";
import { CarDetail } from "@/features/cars";

export const metadata: Metadata = { title: "Car" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A car; `?case=` when staff came from a case (actions are recorded for it). */
export default async function CarPage({ params, searchParams }: PageProps<"/cars/[listingId]">) {
  const [{ listingId }, query] = await Promise.all([params, searchParams]);
  if (!UUID.test(listingId)) {
    notFound();
  }
  const caseParam = typeof query.case === "string" && UUID.test(query.case) ? query.case : null;
  const staff = await getCurrentStaff();
  return <CarDetail listingId={listingId} caseId={caseParam} isSupervisor={staff?.isSupervisor ?? false} />;
}
