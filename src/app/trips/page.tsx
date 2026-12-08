import type { Metadata } from "next";
import { TripsView } from "@/features/trips";

export const metadata: Metadata = { title: "Trips" };

/** Every trip on the platform, latest pick-up first. */
export default function TripsPage() {
  return <TripsView />;
}
